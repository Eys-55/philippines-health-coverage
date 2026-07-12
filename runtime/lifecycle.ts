import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdir, readFile, realpath, rm, writeFile } from 'node:fs/promises'
import { connect } from 'node:net'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'

type PersistedState = { pid: number; port: number; url: string; projectRoot: string; ownerToken: string; startedAt: string }
type PublicState = Omit<PersistedState, 'ownerToken'>
export type UiLifecycleState = PublicState & { status: 'started' | 'reused' }
export type UiStopState = { status: 'stopped' | 'not-running'; pid?: number }
export type UiStatusState = PublicState & { status: 'running' }
type LifecycleOptions = { root?: string; stateDir?: string; port?: number }

const wait = (milliseconds: number) => new Promise((resolve) => setTimeout(resolve, milliseconds))
const statePath = (stateDir: string) => path.join(stateDir, 'health-ui-state.json')
const publicState = (state: PersistedState): PublicState => ({
  pid: state.pid,
  port: state.port,
  url: state.url,
  projectRoot: state.projectRoot,
  startedAt: state.startedAt,
})

async function readState(stateDir: string): Promise<PersistedState | null> {
  try {
    return JSON.parse(await readFile(statePath(stateDir), 'utf8')) as PersistedState
  } catch {
    return null
  }
}

async function health(port: number, ownerToken: string): Promise<{ projectRoot: string } | null> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}/api/health`, {
      headers: { Host: `127.0.0.1:${port}`, 'X-Health-UI-Owner': ownerToken },
      signal: AbortSignal.timeout(500),
    })
    if (!response.ok) return null
    const body = await response.json() as { ok?: boolean; service?: string; projectRoot?: string }
    return body.ok && body.service === 'philippines-health-coverage-ui' && body.projectRoot
      ? { projectRoot: body.projectRoot }
      : null
  } catch {
    return null
  }
}

function processExists(pid: number) {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}

const portIsOpen = (port: number) => new Promise<boolean>((resolve) => {
  const socket = connect({ host: '127.0.0.1', port })
  socket.setTimeout(300)
  socket.once('connect', () => { socket.destroy(); resolve(true) })
  socket.once('timeout', () => { socket.destroy(); resolve(false) })
  socket.once('error', () => resolve(false))
})

export async function startHealthUi(options: LifecycleOptions = {}): Promise<UiLifecycleState> {
  const root = await realpath(options.root ?? fileURLToPath(new URL('..', import.meta.url)))
  const stateDir = options.stateDir ?? path.join(root, 'runtime', '.state')
  const port = options.port ?? 4174
  const previous = await readState(stateDir)
  const occupied = await portIsOpen(port)
  if (occupied && !previous) throw new Error('health-ui-port-conflict')
  const existing = occupied && previous ? await health(port, previous.ownerToken) : null

  if (existing) {
    if (previous && previous.projectRoot === root && await realpath(existing.projectRoot) === root && processExists(previous.pid)) {
      return { ...publicState(previous), status: 'reused' }
    }
    throw new Error('health-ui-port-conflict')
  }
  if (occupied) throw new Error('health-ui-port-conflict')

  if (previous) await rm(statePath(stateDir), { force: true })
  await mkdir(stateDir, { recursive: true })
  const serverPath = fileURLToPath(new URL('./server.ts', import.meta.url))
  const ownerToken = randomBytes(32).toString('hex')
  const logPath = path.join(stateDir, 'health-ui.log')
  const child = spawn(process.execPath, ['--import', 'tsx', serverPath, '--port', String(port)], {
    cwd: root,
    env: { ...process.env, HEALTH_UI_OWNER_TOKEN: ownerToken },
    detached: true,
    stdio: ['ignore', 'ignore', 'ignore'],
  })
  child.unref()

  for (let attempt = 0; attempt < 40; attempt += 1) {
    const live = await health(port, ownerToken)
    if (live && await realpath(live.projectRoot) === root) {
      const state: PersistedState = {
        pid: child.pid!, port, url: `http://127.0.0.1:${port}`, projectRoot: root, ownerToken, startedAt: new Date().toISOString(),
      }
      await writeFile(statePath(stateDir), `${JSON.stringify(state, null, 2)}\n`)
      await writeFile(logPath, `Started ${state.url}\n`)
      return { ...publicState(state), status: 'started' }
    }
    if (child.exitCode !== null) break
    await wait(100)
  }

  if (child.pid && processExists(child.pid)) process.kill(child.pid, 'SIGTERM')
  await rm(statePath(stateDir), { force: true })
  if (await portIsOpen(port)) throw new Error('health-ui-port-conflict')
  throw new Error('health-ui-startup-failed')
}

export async function stopHealthUi(options: LifecycleOptions = {}): Promise<UiStopState> {
  const root = await realpath(options.root ?? fileURLToPath(new URL('..', import.meta.url)))
  const stateDir = options.stateDir ?? path.join(root, 'runtime', '.state')
  const state = await readState(stateDir)
  if (!state || state.projectRoot !== root || !processExists(state.pid)) {
    await rm(statePath(stateDir), { force: true })
    return { status: 'not-running' }
  }
  const live = await health(state.port, state.ownerToken)
  if (!live || await realpath(live.projectRoot) !== root) throw new Error('health-ui-ownership-mismatch')
  process.kill(state.pid, 'SIGTERM')
  for (let attempt = 0; attempt < 30 && processExists(state.pid); attempt += 1) await wait(50)
  await rm(statePath(stateDir), { force: true })
  return { status: 'stopped', pid: state.pid }
}

export async function getHealthUiStatus(options: LifecycleOptions = {}): Promise<UiStatusState | { status: 'not-running' }> {
  const root = await realpath(options.root ?? fileURLToPath(new URL('..', import.meta.url)))
  const stateDir = options.stateDir ?? path.join(root, 'runtime', '.state')
  const state = await readState(stateDir)
  if (!state || state.projectRoot !== root || !processExists(state.pid)) return { status: 'not-running' }
  const live = await health(state.port, state.ownerToken)
  return live && await realpath(live.projectRoot) === root ? { ...publicState(state), status: 'running' } : { status: 'not-running' }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const action = process.argv[2] ?? 'start'
  const result = action === 'stop' ? await stopHealthUi() : action === 'status' ? await getHealthUiStatus() : await startHealthUi()
  process.stdout.write(`${JSON.stringify(result)}\n`)
}
