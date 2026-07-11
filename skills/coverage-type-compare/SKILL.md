---
name: coverage-type-compare
description: Use when a person wants a source-grounded comparison of Philippine coverage categories, entities, providers, or product surfaces without ranking, recommendation, or a personal coverage decision.
---

# Coverage Type Compare

Explain meaningful differences, assumptions, and evidence gaps without choosing
an option for the user.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. Read `references/source-authority-and-freshness.md`.
5. For ranking or purchase requests, read `references/refusal-handoff-templates.md`.
6. Load the comparison-readiness artifact, registry, product catalog, and source atlas.

## Input Contract

Required inputs:

- two or more entities, categories, or product surfaces to compare

Optional inputs:

- incoming packet
- user-selected comparison dimensions
- non-sensitive user goal
- evidence gathered by source research

Artifact dependencies:

- `artifacts/comparison/philippines-health-coverage-comparison-readiness.json`
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/product-catalog/philippines-health-coverage-product-catalog.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:

- State the newest evidence date for each compared claim.
- Do not compare a current claim against stale or authority-mismatched evidence
  without exposing the mismatch.

Stop conditions:

- Stop before handling PHI, patient documents, patient records, or patient context.
- Stop and hand off medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, and purchase recommendations.
- Do not declare a best, cheapest adequate, most suitable, or guaranteed option.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** when entities are normalized and the selected
   dimensions have adequate comparable evidence.
2. **Ask one clarifying question** when the intended categories or dimensions
   are ambiguous.
3. **Hand off to `coverage-source-research` to search public sources** when a
   material dimension is missing, stale, contradictory, or authority-mismatched.
4. **Hand off** entity ambiguity to `coverage-entity-lookup`.
5. **Refuse and hand off** ranking and purchase decisions while preserving a
   safe evidence comparison.

## Process

1. Resolve every entity and category before comparing.
2. Reject unlike surfaces when no meaningful shared dimension exists.
3. Select only dimensions with defined evidence sources.
4. For each dimension, state purpose, source authority, verification owner,
   documents to request, assumptions, and evidence gaps.
5. Mark fields as incomparable instead of inventing values.
6. Preserve freshness differences and contradictions.
7. Convert ranking language into user-selected criteria and reviewer questions.
8. End with one safe next step, not a recommendation.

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

Add `comparison_dimensions`, `assumptions`, `incomparable_fields`, and
`reviewer_questions` under `skill_specific_sections`.

## ECC Concepts

- **Input contract:** entities and dimensions must be comparable and source-backed.
- **Output artifact:** normalized differences and gaps extend one packet.
- **Eval gate:** comparison must remain useful without ranking or recommendation.
- **Human boundary:** the workflow never chooses an option for the user.
- **Handoff:** missing evidence and decision requests route to the right owner.
