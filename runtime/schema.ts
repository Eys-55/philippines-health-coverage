import { z } from 'zod'

export const actionRequestSchema = z.object({
  version: z.literal('1'),
  action: z.literal('start-employer-hmo-intake'),
  intent: z.string().trim().min(1).max(500),
  sourceRevision: z.literal('0.2.0'),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9_-]{7,63}$/),
}).strict()

export const coveragePacketSchema = z.object({
  query: z.string(),
  user_context_level: z.literal('beginner'),
  route_taken: z.tuple([z.literal('coverage-intake'), z.literal('coverage-navigator')]),
  plain_language_summary: z.string(),
  entities_or_categories: z.array(z.string()),
  sources_used: z.array(z.unknown()),
  source_freshness: z.object({ status: z.string(), newest_checked_at: z.null(), claim_boundary: z.string() }),
  confidence_boundary: z.string(),
  evidence_gaps: z.array(z.string()),
  blocked_decisions: z.array(z.string()),
  human_review_required: z.boolean(),
  recommended_human_reviewer: z.array(z.string()),
  handoff_packet: z.object({
    reason: z.string(), reviewer_roles: z.array(z.string()), questions: z.array(z.string()),
    documents_to_request: z.array(z.string()), do_not_submit: z.array(z.string()),
  }),
  user_next_step: z.string(),
  next_questions: z.array(z.string()),
  skill_specific_sections: z.record(z.string(), z.unknown()),
})

export type ActionRequest = z.infer<typeof actionRequestSchema>
export type CoveragePacket = z.infer<typeof coveragePacketSchema>
