---
name: coverage-provider-deep-dive
description: Build an educational deep dive for one Philippine HMO, insurer, provider, or product surface using local artifacts and public source boundaries. Use when a user asks to research a specific coverage provider without recommendations or decisions.
---

# Coverage Provider Deep Dive

Use this skill to create an educational deep dive for one HMO, insurer,
provider, or product surface.

## Input Contract

Required inputs:
- canonical entity id or entity name

Optional inputs:
- product family
- source URLs
- comparison dimensions

Artifact dependencies:
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/product-catalog/philippines-health-coverage-product-catalog.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
- `artifacts/deep-dives/maxicare-hmo-deep-dive-packet.json`

Source freshness expectations:
- State artifact `last_checked_at`.
- Require current public-source verification before external use.

Stop conditions:
- Stop on PHI, patient documents, patient records, or patient-context workflows.
- Stop on medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, or purchase
  recommendations.
- Treat purchase recommendations as blocked decisions.
- Stop if asked to recommend the entity or confirm individual coverage.

## Process

1. Resolve the entity through the registry.
2. Load product-catalog surfaces and source-atlas roles.
3. Use the Maxicare packet as the shape example for deep dives.
4. Summarize source-backed surfaces, gaps, and verification questions.
5. Refuse recommendations and individual decisions.

## Output Contract

Return the shared fields:

- `query`
- `sources_used`
- `confidence_boundary`
- `human_review_required`
- `blocked_decisions`
- `next_questions`

Add `entity_summary`, `product_surfaces`, and `verification_gaps` when useful.
