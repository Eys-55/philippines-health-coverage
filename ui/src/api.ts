import { z } from 'zod'

import { coveragePacketSchema } from '../../runtime/schema'
import type { CoveragePacket } from './packet'

type SessionEnvelope = { csrfToken: string }
export type ActionEnvelope = {
  ok: boolean
  data?: { state: 'success' | 'refusal' | 'awaiting-harness-approval'; packet?: CoveragePacket; safeNextStep?: string }
  error?: { message?: string }
}

const sessionEnvelopeSchema = z.object({ csrfToken: z.string().min(1) })
const actionEnvelopeSchema = z.object({
  ok: z.boolean(),
  data: z.object({
    state: z.enum(['success', 'refusal', 'awaiting-harness-approval']),
    packet: coveragePacketSchema.optional(),
    safeNextStep: z.string().optional(),
  }).optional(),
  error: z.object({ message: z.string().optional() }).optional(),
})

const readJson = async (response: Response): Promise<unknown> => {
  const body: unknown = await response.json()
  if (!body || typeof body !== 'object') throw new Error('invalid_response')
  return body
}

export async function startEmployerHmoIntake(
  idempotencyKey: string,
  intent: string,
  onRunning: () => void,
): Promise<ActionEnvelope> {
  const sessionResponse = await fetch('/api/session', { credentials: 'same-origin' })
  if (!sessionResponse.ok) throw new Error('session_unavailable')
  const session = sessionEnvelopeSchema.parse(await readJson(sessionResponse)) as SessionEnvelope

  onRunning()
  const actionResponse = await fetch('/api/actions', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrfToken },
    body: JSON.stringify({
      version: '1', action: 'start-employer-hmo-intake', intent,
      sourceRevision: '0.2.0', idempotencyKey,
    }),
  })
  const envelope = actionEnvelopeSchema.parse(await readJson(actionResponse)) as ActionEnvelope
  if (!actionResponse.ok && envelope.data?.state !== 'refusal') return envelope
  return envelope
}
