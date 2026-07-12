import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer as createHttpServer } from 'node:http'
import { createServer } from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it } from 'vitest'

import { getHealthUiStatus, startHealthUi, stopHealthUi, type UiLifecycleState } from '../../runtime/lifecycle.js'

const root = path.resolve(import.meta.dirname, '../..')

async function freePort() {
  const server = createServer()
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve))
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('No test port')
  const port = address.port
  await new Promise<void>((resolve) => server.close(() => resolve()))
  return port
}

describe('open-health-ui lifecycle', () => {
  let state: UiLifecycleState | undefined
  let stateDir: string | undefined

  afterEach(async () => {
    if (stateDir) await stopHealthUi({ root, stateDir }).catch(() => undefined)
    if (stateDir) await rm(stateDir, { recursive: true, force: true })
  })

  it('starts, verifies reuse, reports the exact URL, and stops only its owned process', async () => {
    stateDir = await mkdtemp(path.join(os.tmpdir(), 'health-ui-lifecycle-'))
    const port = await freePort()

    state = await startHealthUi({ root, stateDir, port })
    const reused = await startHealthUi({ root, stateDir, port })

    expect(state.status).toBe('started')
    expect(state).not.toHaveProperty('ownerToken')
    expect(state.url).toBe(`http://127.0.0.1:${port}`)
    expect(reused).toMatchObject({ status: 'reused', pid: state.pid, url: state.url })
    const running = await getHealthUiStatus({ root, stateDir })
    expect(running).toMatchObject({ status: 'running', pid: state.pid })
    expect(running).not.toHaveProperty('ownerToken')
    expect(await stopHealthUi({ root, stateDir })).toMatchObject({ status: 'stopped', pid: state.pid })
    expect(await stopHealthUi({ root, stateDir })).toEqual({ status: 'not-running' })
    expect(await getHealthUiStatus({ root, stateDir })).toEqual({ status: 'not-running' })
    state = undefined
  }, 15_000)

  it('reports a port conflict without killing the other process', async () => {
    stateDir = await mkdtemp(path.join(os.tmpdir(), 'health-ui-lifecycle-'))
    const occupied = createHttpServer((_request, response) => response.writeHead(404).end())
    await new Promise<void>((resolve) => occupied.listen(0, '127.0.0.1', resolve))
    const address = occupied.address()
    if (!address || typeof address === 'string') throw new Error('No occupied port')

    await expect(startHealthUi({ root, stateDir, port: address.port })).rejects.toThrow('health-ui-port-conflict')
    expect(occupied.listening).toBe(true)
    occupied.close()
    occupied.unref()
  })

  it('replaces stale ownership state when the recorded process and port are gone', async () => {
    stateDir = await mkdtemp(path.join(os.tmpdir(), 'health-ui-lifecycle-'))
    const port = await freePort()
    await mkdir(stateDir, { recursive: true })
    await writeFile(path.join(stateDir, 'health-ui-state.json'), JSON.stringify({
      pid: 999_999,
      port,
      url: `http://127.0.0.1:${port}`,
      projectRoot: root,
      startedAt: new Date(0).toISOString(),
    }))

    state = await startHealthUi({ root, stateDir, port })
    expect(state).toMatchObject({ status: 'started', port, projectRoot: root })
  }, 15_000)

  it('treats malformed state as not running', async () => {
    stateDir = await mkdtemp(path.join(os.tmpdir(), 'health-ui-lifecycle-'))
    await writeFile(path.join(stateDir, 'health-ui-state.json'), '{')
    expect(await getHealthUiStatus({ root, stateDir })).toEqual({ status: 'not-running' })
    expect(await stopHealthUi({ root, stateDir })).toEqual({ status: 'not-running' })
  })

  it('does not trust stale state when another process occupies the recorded port', async () => {
    stateDir = await mkdtemp(path.join(os.tmpdir(), 'health-ui-lifecycle-'))
    const occupied = createHttpServer((_request, response) => response.writeHead(404).end())
    await new Promise<void>((resolve) => occupied.listen(0, '127.0.0.1', resolve))
    const address = occupied.address()
    if (!address || typeof address === 'string') throw new Error('No occupied port')
    await writeFile(path.join(stateDir, 'health-ui-state.json'), JSON.stringify({
      pid: 999_999,
      port: address.port,
      url: `http://127.0.0.1:${address.port}`,
      projectRoot: root,
      startedAt: new Date(0).toISOString(),
    }))

    await expect(startHealthUi({ root, stateDir, port: address.port })).rejects.toThrow('health-ui-port-conflict')
    expect(occupied.listening).toBe(true)
    occupied.close()
    occupied.unref()
  })

  it('refuses to stop a live PID when its recorded companion is not healthy', async () => {
    stateDir = await mkdtemp(path.join(os.tmpdir(), 'health-ui-lifecycle-'))
    const port = await freePort()
    await writeFile(path.join(stateDir, 'health-ui-state.json'), JSON.stringify({
      pid: process.pid,
      port,
      url: `http://127.0.0.1:${port}`,
      projectRoot: root,
      startedAt: new Date().toISOString(),
    }))

    expect(await getHealthUiStatus({ root, stateDir })).toEqual({ status: 'not-running' })
    await expect(stopHealthUi({ root, stateDir })).rejects.toThrow('health-ui-ownership-mismatch')
  })
})
