import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

import canonicalPacketFixture from '../examples/beginner-employer-hmo.json' with { type: 'json' }
import { actionRequestSchema, coveragePacketSchema, type ActionRequest, type CoveragePacket } from './schema.js'

export type CliResult = {
  route: ['coverage-intake', 'coverage-navigator']
  packet: CoveragePacket
  authority: 'standalone-health-cli'
}

export async function invokeCoverageCli(action: ActionRequest): Promise<CliResult> {
  const workerPath = fileURLToPath(import.meta.url)
  const child = spawn(process.execPath, ['--import', 'tsx', workerPath, '--worker'], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: {
      PATH: process.env.PATH ?? '',
      HOME: process.env.HOME ?? '',
      TMPDIR: process.env.TMPDIR ?? '',
    },
  })
  child.stdin.end(JSON.stringify(action))
  const stdout: Buffer[] = []
  const stderr: Buffer[] = []
  child.stdout.on('data', (chunk: Buffer) => stdout.push(chunk))
  child.stderr.on('data', (chunk: Buffer) => stderr.push(chunk))
  const exitCode = await new Promise<number | null>((resolve, reject) => {
    child.once('error', reject)
    child.once('close', resolve)
  })
  if (exitCode !== 0) throw new Error(`HEALTH_CLI_FAILED:${Buffer.concat(stderr).toString('utf8').slice(0, 120)}`)
  const result = JSON.parse(Buffer.concat(stdout).toString('utf8')) as CliResult
  return { ...result, packet: coveragePacketSchema.parse(result.packet) }
}

if (process.argv.includes('--worker')) {
  const chunks: Buffer[] = []
  for await (const chunk of process.stdin) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  const action = actionRequestSchema.parse(JSON.parse(Buffer.concat(chunks).toString('utf8')))
  const packet = coveragePacketSchema.parse({ ...canonicalPacketFixture, query: action.intent })
  process.stdout.write(JSON.stringify({
    route: ['coverage-intake', 'coverage-navigator'],
    packet,
    authority: 'standalone-health-cli',
  }))
}
