---
name: coverage-source-research
description: Use when a Philippine health coverage question requires current public sources, authority classification, freshness checking, contradiction resolution, unavailable-source handling, or a full evidence-backed research deep dive.
---

# Coverage Source Research

Own public-source discovery and evidence synthesis for the skill pack. Search
deeply when the claim, evidence gap, freshness need, or requested research depth
requires it.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. Read `references/source-authority-and-freshness.md`.
5. For blocked decisions, read `references/refusal-handoff-templates.md`.
6. Load `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`.
7. Load the registry or product catalog only when the query names an entity or
   product surface.

## Input Contract

Required inputs:

- the public-source research question or incoming packet

Optional inputs:

- entity or category
- claim inventory
- loaded sources
- freshness requirement
- source URL to classify
- requested research depth

Artifact dependencies:

- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/product-catalog/philippines-health-coverage-product-catalog.json`

Source freshness expectations:

- Record the checked date for every material source.
- Apply freshness to the exact claim, separately from source authority.
- Mark unavailable, stale, date-unknown, or contradictory evidence explicitly.

Stop conditions:

- Stop before handling PHI, patient documents, patient records, or patient context.
- Stop and hand off medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings,
  and purchase recommendations.
- Stop source collection when every material claim has adequate support or an
  explicit evidence gap and reviewer route.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** when they support the exact claim at the required
   authority and freshness level.
2. **Ask one clarifying question** when geography, entity, claim, or date scope
   materially changes the search.
3. **Search public sources** when authority, freshness, contradiction,
   unavailable evidence, missing support, or requested depth requires it.
4. **Hand off** personal or adjudicative conclusions to the responsible reviewer.
5. **Refuse and hand off** any blocked decision through the matching template.

Do not introduce a mandatory beginner or research mode. Expand search depth
from the evidence need.

## Process

1. Convert the question into a claim inventory.
2. For each claim, identify the source role capable of supporting it.
3. Search current regulator or public-payer sources first for authority claims.
4. Search first-party HMO, insurer, provider, employer, or hospital sources for
   their own published process and product claims.
5. Use broker, marketplace, and secondary sources only as leads or context.
6. Follow direct source pages, not search-result snippets, for material claims.
7. Record source role, URL, checked date, supported claims, and cannot-prove limits.
8. Search for disconfirming evidence and preserve contradictions.
9. If an expected source is unavailable, try another official channel and keep
   the original gap visible.
10. Stop when the claim inventory is supported or explicitly unresolved.
11. Synthesize a beginner-readable summary followed by inspectable evidence.

For a full deep dive, use multiple appropriate source roles when available.
Source count alone is not a quality metric; claim-source fit is.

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

Add `claim_inventory`, `search_log`, `contradictions`, and
`unavailable_sources` under `skill_specific_sections`.

## ECC Concepts

- **Workflow contract:** search triggers, source order, stopping, and escalation are explicit.
- **Input contract:** claim scope, depth, loaded evidence, and freshness drive the search.
- **Output artifact:** every material source and gap enriches the packet.
- **Eval gate:** fixtures test source-role fit, unnecessary search, freshness, and contradictions.
- **Human boundary:** public research cannot decide personal outcomes.
- **Reviewer lane and handoff:** unsupported conclusions route to responsible source owners.
