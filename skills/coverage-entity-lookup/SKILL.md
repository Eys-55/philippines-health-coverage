---
name: coverage-entity-lookup
description: Identify Philippine health coverage entities and product names using the local registry and source atlas. Use when a user asks whether something is PhilHealth, an HMO, insurer, broker, provider, product brand, alias, or unknown entity.
---

# Coverage Entity Lookup

Use this skill to classify a named organization, product, alias, or source
surface in the Philippine health coverage domain.

## Input Contract

Required inputs:
- entity or product name

Optional inputs:
- alias
- source URL
- user-provided context

Artifact dependencies:
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:
- State registry `last_checked_at`.
- Distinguish registry evidence from current authority verification.

Stop conditions:
- Stop on PHI, patient documents, patient records, or patient-context workflows.
- Stop on medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, or purchase
  recommendations.
- Treat purchase recommendations as blocked decisions.
- Stop if the user asks to certify legitimacy beyond cited source evidence.

## Process

1. Search canonical names, aliases, former names, and product names in the
   registry.
2. Classify the result as PhilHealth, HMO, insurer, broker, provider, product
   brand, or unknown.
3. Cite registry and source-atlas evidence.
4. Explain what is known, unknown, and human-verifiable.

## Output Contract

Return the shared fields:

- `query`
- `sources_used`
- `confidence_boundary`
- `human_review_required`
- `blocked_decisions`
- `next_questions`

Add `entity_classification` and `matched_aliases` when available.
