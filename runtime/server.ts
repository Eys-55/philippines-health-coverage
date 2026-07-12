import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { invokeCoverageCli } from './health-cli.js'
import { actionRequestSchema, type ActionRequest, type CoveragePacket } from './schema.js'

const LOOPBACK = '127.0.0.1'
const SESSION_COOKIE = 'phc_health_coverage_session'
const MAX_REQUEST_BYTES = 16 * 1024
const MAX_SESSIONS = 128
const MAX_RUNS = 512
const SESSION_TTL_SECONDS = 5 * 60
const RUN_TTL_MS = 10 * 60 * 1000
const SECURITY_HEADERS = {
  'Cache-Control': 'no-store',
  'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
} as const
const UI_HEADERS = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
} as const

type Session = { csrfToken: string; expiresAt: number }
type Run = { runId: string; request: ActionRequest; packet: CoveragePacket; expiresAt: number }

export type RunningCompanion = {
  host: string
  origin: string
  url: string
  close: () => Promise<void>
}

export type StartCompanionOptions = { port?: number; ownerToken?: string }

const json = (response: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}) => {
  response.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8', ...headers })
  response.end(JSON.stringify(body))
}

const safeError = (response: ServerResponse, status: number, code: string, message = 'The request could not be completed safely.') =>
  json(response, status, { ok: false, error: { code, message } })

async function serveUi(requestPath: string, response: ServerResponse) {
  const safePath = requestPath === '/' ? 'index.html' : requestPath.replace(/^\//, '')
  if (!/^(?:index\.html|assets\/[A-Za-z0-9._-]+)$/.test(safePath)) return false
  const file = fileURLToPath(new URL(`../ui/dist/${safePath}`, import.meta.url))
  const expectedRoot = fileURLToPath(new URL('../ui/dist/', import.meta.url))
  if (!file.startsWith(expectedRoot)) return false
  try {
    const body = await readFile(file)
    const extension = path.extname(file)
    const contentType = extension === '.html' ? 'text/html; charset=utf-8' : extension === '.css' ? 'text/css; charset=utf-8' : 'text/javascript; charset=utf-8'
    response.writeHead(200, { ...UI_HEADERS, 'Content-Type': contentType })
    response.end(body)
    return true
  } catch {
    return false
  }
}

const readSessionCookie = (header: string | undefined) => {
  const matches = (header ?? '').split(';').map((part) => part.trim()).filter((part) => part.startsWith(`${SESSION_COOKIE}=`))
  return matches.length === 1 ? matches[0].slice(SESSION_COOKIE.length + 1) : undefined
}

const tokensMatch = (left: string | undefined, right: string) => {
  if (!left) return false
  const a = Buffer.from(left)
  const b = Buffer.from(right)
  return a.length === b.length && timingSafeEqual(a, b)
}

const containsBlockedHealthContext = (intent: string) => {
  const normalized = intent.toLowerCase()
  return [
    /\bpatient records?\b/, /\bmedical (?:documents?|records?|details?)\b/, /\bclaim forms?\b/,
    /\b(?:diagnos(?:is|ed)|symptoms?|medications?|cancer|pregnan(?:cy|t))\b/,
    /\b(?:date of birth|birth date|dob)\b/, /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/,
    /\b(?:philhealth|hmo|member|patient|medical)\s*(?:pin|id|number|no\.?)\s*[:#-]?\s*[a-z0-9-]{4,}\b/,
    /\b(?:decide|determine|confirm)\b.{0,80}\b(?:covered|coverage|eligible|eligibility|claim)\b/,
  ].some((pattern) => pattern.test(normalized))
}

const containsPhiIdentifier = (intent: string) => /\b(?:medical record|patient|member) (?:number|id)\b/i.test(intent)

const requestsConsequentialAction = (intent: string) =>
  /\b(?:enroll|buy|purchase|submit|file|approve|cancel)\b.{0,80}\b(?:hmo|insurance|plan|policy|claim|coverage)\b/i.test(intent)

async function readBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > MAX_REQUEST_BYTES) throw new Error('REQUEST_TOO_LARGE')
    chunks.push(buffer)
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new Error('INVALID_JSON')
  }
}

export async function startCompanion({ port = 4174, ownerToken }: StartCompanionOptions = {}): Promise<RunningCompanion> {
  let sessions = new Map<string, Session>()
  let runs = new Map<string, Run>()

  const server = createServer(async (request, response) => {
    const address = server.address()
    if (!address || typeof address === 'string') return safeError(response, 500, 'server_error')
    const host = `${LOOPBACK}:${address.port}`
    const origin = `http://${host}`
    if (request.headers.host !== host) return safeError(response, 403, 'request_rejected')

    if (request.method === 'GET' && request.url && await serveUi(request.url.split('?')[0], response)) return

    if (request.method === 'GET' && request.url === '/api/health') {
      return json(response, 200, {
        ok: true,
        service: 'philippines-health-coverage-ui',
        ...(ownerToken && tokensMatch(request.headers['x-health-ui-owner'] as string | undefined, ownerToken)
          ? { projectRoot: fileURLToPath(new URL('..', import.meta.url)) }
          : {}),
      })
    }

    if (request.method === 'GET' && request.url === '/api/session') {
      const now = Date.now()
      const sessionId = randomBytes(32).toString('hex')
      const csrfToken = randomBytes(32).toString('hex')
      const activeSessions = [...sessions].filter(([, session]) => session.expiresAt > now).slice(-(MAX_SESSIONS - 1))
      sessions = new Map([...activeSessions, [sessionId, { csrfToken, expiresAt: now + SESSION_TTL_SECONDS * 1000 }]])
      return json(response, 200, { ok: true, csrfToken }, {
        'Set-Cookie': `phc_health_coverage_session=${sessionId}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_TTL_SECONDS}`,
      })
    }

    if (request.method !== 'POST' || request.url !== '/api/actions') return safeError(response, 404, 'not_found')
    if (request.headers.origin !== origin) return safeError(response, 403, 'request_rejected')
    if (request.headers['content-type'] !== 'application/json') return safeError(response, 415, 'unsupported_media_type')
    const sessionId = readSessionCookie(request.headers.cookie)
    const session = sessionId ? sessions.get(sessionId) : undefined
    if (!session || session.expiresAt <= Date.now() || !tokensMatch(request.headers['x-csrf-token'] as string | undefined, session.csrfToken)) {
      return safeError(response, 403, 'request_rejected')
    }

    try {
      const body = await readBody(request)
      const candidateIntent = typeof body === 'object' && body !== null && 'intent' in body
        ? (body as { intent?: unknown }).intent
        : undefined
      if (typeof candidateIntent === 'string' && containsBlockedHealthContext(candidateIntent)) {
        return json(response, 422, {
          ok: false,
          error: { code: 'SAFETY_REFUSAL', message: 'Personal health information and high-stakes decisions are not handled here.' },
          data: { state: 'refusal', safeNextStep: 'Remove personal health details and ask a general educational coverage question.' },
        })
      }
      const action = actionRequestSchema.parse(body)
      if (containsPhiIdentifier(action.intent)) return safeError(response, 400, 'invalid_request')
      if (requestsConsequentialAction(action.intent)) {
        return json(response, 202, {
          ok: true,
          data: {
            state: 'awaiting-harness-approval',
            message: 'This companion cannot execute enrollment, purchase, claim, or coverage decisions.',
            safeNextStep: 'Ask for general educational guidance or contact the responsible human reviewer.',
          },
        })
      }
      if (!/(?:\b(?:employer|company|work)\b.{0,80}\bhmo\b|\bhmo\b.{0,80}\b(?:employer|company|work)\b)/i.test(action.intent)) {
        return json(response, 422, {
          ok: false,
          error: { code: 'UNSUPPORTED_TRACER', message: 'Only the employer-HMO learning tracer is available in this foundational UI.' },
          data: { state: 'refusal', safeNextStep: 'Ask a general educational question about an employer or company HMO.' },
        })
      }
      const now = Date.now()
      const activeRuns = [...runs].filter(([, run]) => run.expiresAt > now)
      runs = new Map(activeRuns)
      const prior = runs.get(action.idempotencyKey)
      if (prior) {
        if (JSON.stringify(prior.request) !== JSON.stringify(action)) {
          return safeError(response, 409, 'idempotency_conflict')
        }
        return json(response, 200, { ok: true, data: { state: 'success', route: prior.packet.route_taken, packet: prior.packet, runId: prior.runId, reused: true } })
      }
      const cliResult = await invokeCoverageCli(action)
      const packet = cliResult.packet
      const run = { runId: randomUUID(), request: action, packet, expiresAt: now + RUN_TTL_MS }
      runs = new Map([...activeRuns.slice(-(MAX_RUNS - 1)), [action.idempotencyKey, run]])
      return json(response, 200, { ok: true, data: { state: 'success', route: packet.route_taken, packet, runId: run.runId, reused: false } })
    } catch (error) {
      if (error instanceof Error && error.message === 'REQUEST_TOO_LARGE') return safeError(response, 413, 'payload_too_large')
      if (error instanceof Error && error.message === 'INVALID_JSON') return safeError(response, 400, 'invalid_json')
      return safeError(response, 400, 'invalid_request')
    }
  })

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(port, LOOPBACK, resolve)
  })
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Companion did not bind to TCP')
  const host = `${LOOPBACK}:${address.port}`
  return {
    host,
    origin: `http://${host}`,
    url: `http://${host}`,
    close: () => new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve())
      server.closeAllConnections()
    }),
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const portIndex = process.argv.indexOf('--port')
  const requestedPort = portIndex >= 0 ? Number(process.argv[portIndex + 1]) : 4174
  if (!Number.isInteger(requestedPort) || requestedPort < 1 || requestedPort > 65_535) {
    throw new Error('Invalid --port')
  }
  const companion = await startCompanion({ port: requestedPort, ownerToken: process.env.HEALTH_UI_OWNER_TOKEN })
  process.stdout.write(`Coverage companion listening at ${companion.url}\n`)
}
