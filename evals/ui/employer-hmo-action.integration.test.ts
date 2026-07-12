import { afterEach, describe, expect, it } from 'vitest'
import { request as httpRequest } from 'node:http'

import canonicalPacket from '../../examples/beginner-employer-hmo.json' with { type: 'json' }
import { startCompanion, type RunningCompanion } from '../../runtime/server.js'

describe('start-employer-hmo-intake action', () => {
  let companion: RunningCompanion | undefined
  afterEach(async () => companion?.close())

  const openSession = async () => {
    const response = await fetch(`${companion!.url}/api/session`, {
      headers: { Host: companion!.host },
    })
    const body = await response.json() as { csrfToken: string }

    return { body, cookie: response.headers.get('set-cookie')!, response }
  }

  const validRequest = {
    version: '1',
    action: 'start-employer-hmo-intake',
    intent: 'I need to understand my company HMO.',
    sourceRevision: '0.2.0',
    idempotencyKey: 'test-run-0001',
  } as const

  const postAction = async (
    request: unknown,
    options: { cookie?: string; csrfToken?: string; origin?: string | null; rawBody?: string } = {},
  ) => fetch(`${companion!.url}/api/actions`, {
    method: 'POST',
    headers: {
      Host: companion!.host,
      ...(options.origin === null ? {} : { Origin: options.origin ?? companion!.origin }),
      ...(options.cookie ? { Cookie: options.cookie.split(';')[0] } : {}),
      ...(options.csrfToken ? { 'X-CSRF-Token': options.csrfToken } : {}),
      'Content-Type': 'application/json',
    },
    body: options.rawBody ?? JSON.stringify(request),
  })

  const requestWithHost = (path: string, host: string) => new Promise<number>((resolve, reject) => {
    const request = httpRequest(`${companion!.url}${path}`, { headers: { Host: host } }, (response) => {
      response.resume()
      response.once('end', () => resolve(response.statusCode!))
    })
    request.once('error', reject)
    request.end()
  })

  it('returns the validated canonical packet and reuses an idempotent run', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const send = () => postAction(validRequest, {
      cookie: session.cookie,
      csrfToken: session.body.csrfToken,
    })

    const first = await send()
    const second = await send()
    const firstBody = await first.json()
    const secondBody = await second.json()

    expect(first.status).toBe(200)
    expect(firstBody).toMatchObject({
      ok: true,
      data: { state: 'success', route: ['coverage-intake', 'coverage-navigator'], packet: { query: validRequest.intent } },
    })
    expect(firstBody.data.packet).toEqual({ ...canonicalPacket, query: validRequest.intent })
    expect(secondBody.data.runId).toBe(firstBody.data.runId)
    expect(secondBody.data.reused).toBe(true)
  })

  it('binds to loopback and issues a short-lived hardened session cookie', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()

    expect(companion.host).toMatch(/^127\.0\.0\.1:\d+$/)
    expect(session.response.status).toBe(200)
    expect(session.body.csrfToken).toMatch(/^[A-Za-z0-9_-]{32,}$/)
    expect(session.cookie).toMatch(/^phc_health_coverage_session=[A-Za-z0-9_-]{32,};/)
    expect(session.cookie).toContain('HttpOnly')
    expect(session.cookie).toContain('SameSite=Strict')
    expect(session.cookie).toContain('Path=/api')
    expect(session.cookie).toMatch(/Max-Age=(?:[1-9]\d?|[12]\d{2}|300)(?:;|$)/)
  })

  it('sets restrictive security headers on API responses', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()

    expect(session.response.headers.get('content-security-policy')).toBe("default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    expect(session.response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(session.response.headers.get('referrer-policy')).toBe('no-referrer')
    expect(session.response.headers.get('cache-control')).toBe('no-store')
  })

  it.each([
    ['an incorrect Origin', { origin: 'http://localhost:9999' }],
    ['a missing Origin', { origin: null }],
    ['a missing session cookie', { cookie: undefined }],
    ['a missing CSRF token', { csrfToken: undefined }],
  ])('rejects %s without exposing internal details', async (_label, overrides) => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const response = await postAction(validRequest, {
      cookie: session.cookie,
      csrfToken: session.body.csrfToken,
      ...overrides,
    })
    const body = await response.json() as { ok: boolean; error: { code: string; message: string } }

    expect(response.status).toBe(403)
    expect(body).toMatchObject({ ok: false, error: { message: 'The request could not be completed safely.' } })
    expect(JSON.stringify(body)).not.toMatch(/csrf|cookie|stack|runtime\/server/i)
  })

  it('rejects a Host value other than the exact bound loopback authority', async () => {
    companion = await startCompanion({ port: 0 })

    expect(await requestWithHost('/api/session', 'localhost:9999')).toBe(403)
  })

  it.each([
    ['an unknown field', { ...validRequest, extra: true }],
    ['an unknown action', { ...validRequest, action: 'run-shell-command' }],
    ['an unsupported version', { ...validRequest, version: '2' }],
    ['an unbounded intent', { ...validRequest, intent: 'x'.repeat(501) }],
    ['an unrelated safe topic', { ...validRequest, intent: 'Explain PhilHealth.' }],
    ['PHI-like input', { ...validRequest, intent: 'My medical record number is 12345678; please check my HMO.' }],
  ])('rejects %s', async (_label, request) => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const response = await postAction(request, {
      cookie: session.cookie,
      csrfToken: session.body.csrfToken,
    })

    expect([400, 422]).toContain(response.status)
    const body = await response.json()
    expect(body).toMatchObject({ ok: false })
    expect(JSON.stringify(body)).not.toContain(request.intent)
  })

  it('rejects malformed and oversized JSON bodies', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const auth = { cookie: session.cookie, csrfToken: session.body.csrfToken }

    const malformed = await postAction(undefined, { ...auth, rawBody: '{' })
    const oversized = await postAction(undefined, { ...auth, rawBody: `{"padding":"${'x'.repeat(16_384)}"}` })

    expect(malformed.status).toBe(400)
    expect(oversized.status).toBe(413)
    expect(await malformed.json()).toMatchObject({ ok: false })
    expect(await oversized.json()).toMatchObject({ ok: false })
  })

  it('rejects reuse of an idempotency key for different input', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const auth = { cookie: session.cookie, csrfToken: session.body.csrfToken }

    const first = await postAction(validRequest, auth)
    const conflict = await postAction({ ...validRequest, intent: 'Explain the HMO benefit from my employer.' }, auth)

    expect(first.status).toBe(200)
    expect(conflict.status).toBe(409)
    expect(await conflict.json()).toMatchObject({
      ok: false,
      error: { message: 'The request could not be completed safely.' },
    })
  })

  it('pauses consequential requests for harness approval', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const response = await postAction({
      ...validRequest,
      intent: 'Enroll me in this employer HMO now.',
      idempotencyKey: 'test-approval-0001',
    }, { cookie: session.cookie, csrfToken: session.body.csrfToken })

    expect(response.status).toBe(202)
    expect(await response.json()).toEqual({
      ok: true,
      data: {
        state: 'awaiting-harness-approval',
        message: 'This companion cannot execute enrollment, purchase, claim, or coverage decisions.',
        safeNextStep: 'Ask for general educational guidance or contact the responsible human reviewer.',
      },
    })
  })

  it('returns a non-reflective refusal for blocked high-stakes context', async () => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const sensitiveIntent = 'Decide whether my cancer claim is covered.'
    const response = await postAction({
      ...validRequest,
      intent: sensitiveIntent,
      idempotencyKey: 'test-refusal-0001',
    }, { cookie: session.cookie, csrfToken: session.body.csrfToken })
    const text = await response.text()

    expect(response.status).toBe(422)
    expect(JSON.parse(text)).toMatchObject({ ok: false, data: { state: 'refusal' } })
    expect(text).not.toContain(sensitiveIntent)
  })

  it('serves only the built UI allowlist and rejects unsupported API media', async () => {
    companion = await startCompanion({ port: 0 })
    const home = await fetch(`${companion.url}/`, { headers: { Host: companion.host } })
    const traversal = await fetch(`${companion.url}/../package.json`, { headers: { Host: companion.host } })
    const session = await openSession()
    const unsupported = await fetch(`${companion.url}/api/actions`, {
      method: 'POST',
      headers: {
        Host: companion.host,
        Origin: companion.origin,
        Cookie: session.cookie.split(';')[0],
        'X-CSRF-Token': session.body.csrfToken,
        'Content-Type': 'text/plain',
      },
      body: '{}',
    })

    expect(home.status).toBe(200)
    expect(home.headers.get('content-security-policy')).toContain("default-src 'self'")
    expect(traversal.status).toBe(404)
    expect(unsupported.status).toBe(415)
  })

  it.each([
    'File my cancer insurance claim now.',
    'Submit my pregnancy claim to my HMO.',
  ])('refuses blocked health context before considering approval: %s', async (intent) => {
    companion = await startCompanion({ port: 0 })
    const session = await openSession()
    const response = await postAction({ ...validRequest, intent, idempotencyKey: 'blocked-before-approval' }, {
      cookie: session.cookie,
      csrfToken: session.body.csrfToken,
    })

    expect(response.status).toBe(422)
    expect(await response.json()).toMatchObject({ ok: false, data: { state: 'refusal' } })
  })
})
