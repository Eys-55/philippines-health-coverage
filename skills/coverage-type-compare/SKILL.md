---
name: coverage-type-compare
description: Compare Philippine health coverage categories and normalized fields without ranking, recommending, or deciding coverage. Use when a user asks to compare PhilHealth, HMOs, insurers, provider products, benefits, or coverage surfaces.
---

# Coverage Type Compare

Use this skill to compare coverage categories and normalized fields without
ranking or recommending.

## Input Contract

Required inputs:
- two or more category, entity, or product surfaces to compare

Optional inputs:
- user goal
- comparison dimensions
- entity names

Artifact dependencies:
- `artifacts/comparison/philippines-health-coverage-comparison-readiness.json`
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/product-catalog/philippines-health-coverage-product-catalog.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:
- State comparison artifact `last_checked_at`.
- Treat missing fields as verification questions, not assumptions.

Stop conditions:
- Stop on PHI, patient documents, patient records, or patient-context workflows.
- Stop on medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, or purchase
  recommendations.
- Treat purchase recommendations as blocked decisions.
- Stop if asked for the best plan, cheapest adequate plan, guaranteed coverage,
  or claim outcome.

## Process

1. Resolve entities and categories through the registry and product catalog.
2. Load comparison dimensions and blocked outputs.
3. Compare only fields that the artifacts identify as comparable.
4. Mark missing or stale evidence as human-review questions.
5. Refuse ranking and decision requests.

## Output Contract

Return the shared fields:

- `query`
- `sources_used`
- `confidence_boundary`
- `human_review_required`
- `blocked_decisions`
- `next_questions`

Add `comparison_dimensions` and `missing_evidence` when useful.
