---
name: coverage-provider-deep-dive
description: Use when a person needs a full public-source deep dive on one Philippine HMO, insurer, provider, or product surface, including authority, products, freshness, contradictions, evidence gaps, and reviewer questions.
---

# Coverage Provider Deep Dive

Build a multi-source educational synthesis for one named coverage entity while
keeping organization facts, product claims, and personal decisions separate.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. Read `references/source-authority-and-freshness.md`.
5. For a blocked request, read `references/refusal-handoff-templates.md`.
6. Load the registry, product catalog, source atlas, and existing deep-dive
   artifact before searching.

## Input Contract

Required inputs:

- canonical entity id, entity name, or incoming packet

Optional inputs:

- product family
- claims to investigate
- source URLs
- comparison dimensions
- requested research depth

Artifact dependencies:

- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/product-catalog/philippines-health-coverage-product-catalog.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
- `artifacts/deep-dives/maxicare-hmo-deep-dive-packet.json`

Source freshness expectations:

- Record checked dates for all material sources.
- Verify current authority and product claims before describing them as current.
- Preserve stale, unavailable, and contradictory evidence.

Stop conditions:

- Stop before handling PHI, patient documents, patient records, or patient context.
- Stop and hand off medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, and purchase recommendations.
- Do not conclude personal coverage, contractual entitlement, current network
  participation, quality, or suitability.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** for a clearly scoped educational summary when their
   authority and freshness fit the question.
2. **Ask one clarifying question** when entity, product surface, claim scope, or
   requested depth is ambiguous.
3. **Search public sources** directly for current authority, product claims,
   support channels, contradictions, or a requested full deep dive.
4. **Hand off** a broader missing-evidence lane to `coverage-source-research`
   when it exceeds the named entity scope.
5. **Refuse and hand off** personal decisions through the matching safety template.

## Process

1. Resolve the entity and aliases through the registry.
2. Separate research lanes: identity, authority, product surfaces, public
   support channels, and unresolved claims.
3. Build a claim inventory for each lane.
4. Search current authority sources and first-party sources that can support
   those claims.
5. Use secondary sources only to identify leads or contradictions.
6. Record source role, URL, checked date, supported claim, and cannot-prove limit.
7. Keep organization identity distinct from product and marketing claims.
8. Preserve contradictions, stale evidence, unavailable sources, and gaps.
9. Synthesize a beginner-readable summary followed by research detail.
10. Route contractual, personal, network, or purchase questions to the named reviewers.

For a full deep dive, use multiple appropriate source roles when available and
explain why each source belongs.

## Output Contract

Create or update all shared fields:

- `query`
- `user_context_level`
- `route_taken`
- `plain_language_summary`
- `entities_or_categories`
- `sources_used`
- `source_freshness`
- `confidence_boundary`
- `evidence_gaps`
- `blocked_decisions`
- `human_review_required`
- `recommended_human_reviewer`
- `handoff_packet`
- `user_next_step`
- `next_questions`
- `skill_specific_sections`

Add `entity_summary`, `product_surfaces`, `claim_inventory`,
`contradictions`, and `verification_gaps` under `skill_specific_sections`.

## ECC Concepts

- **Workflow contract:** the deep-dive lanes and stopping rules are explicit.
- **Output artifact:** all synthesis enriches one inspectable packet.
- **Eval gate:** multi-source support, contradictions, and freshness are tested.
- **Human boundary:** public evidence cannot decide personal or contractual outcomes.
- **Handoff and reviewer lane:** unresolved claims route to the responsible role.
