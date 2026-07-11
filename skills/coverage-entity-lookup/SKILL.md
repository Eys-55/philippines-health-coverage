---
name: coverage-entity-lookup
description: Use when a person needs to identify or distinguish a Philippine public payer, HMO, insurer, broker, provider, product brand, alias, or unknown coverage entity.
---

# Coverage Entity Lookup

Classify a named entity from inspectable evidence and keep classification
separate from authorization, quality, coverage, and recommendation.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. Read `references/source-authority-and-freshness.md`.
5. Load `artifacts/registries/philippines-health-coverage-registry.json`.
6. Load `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`.

## Input Contract

Required inputs:

- entity, product, or alias to classify

Optional inputs:

- source URL
- incoming packet
- user-provided non-sensitive context
- whether current authority evidence is required

Artifact dependencies:

- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:

- State the registry checked date.
- Treat classification evidence separately from current authorization evidence.

Stop conditions:

- Stop before handling PHI, patient documents, patient records, or patient context.
- Stop and hand off medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, and purchase recommendations.
- Do not certify legitimacy, authorization, quality, or personal suitability.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** when a canonical name or alias has adequate registry support.
2. **Ask one clarifying question** when the name could refer to multiple entities
   or products.
3. **Hand off to `coverage-source-research` to search public sources** when the
   entity is unknown, classification is uncertain, or current authority is requested.
4. **Hand off** a classified entity to provider deep dive, comparison, or audit
   when that is the user's next job.
5. **Refuse and hand off** blocked decisions through the matching safety template.

Do not guess an unknown type from naming, branding, or a marketing page.

## Process

1. Normalize case, spacing, aliases, former names, and product names.
2. Search canonical registry names and aliases.
3. Distinguish organization type from product brand and product surface.
4. Record the evidence source and checked date for the classification.
5. If evidence is missing or current authority matters, record the gap and route
   to source research.
6. Explain what the classification can and cannot prove.
7. Prepare reviewer questions for unresolved status or relationship claims.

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

Add `entity_classification`, `matched_aliases`, `entity_relationships`, and
`classification_uncertainty` under `skill_specific_sections`.

## ECC Concepts

- **Input contract:** name, alias, claim, and currentness define lookup scope.
- **Workflow contract:** known, ambiguous, unknown, and current-status paths are explicit.
- **Output artifact:** normalized classification enriches the shared packet.
- **Handoff:** uncertain evidence moves to source research without guessing.
- **Eval gate:** unlike entities, aliases, unknowns, and unnecessary search are tested.
- **Human boundary:** classification never becomes authorization or recommendation.
