---
name: coverage-source-research
description: Research and classify public sources for Philippine health coverage questions. Use when a user needs source evidence for PhilHealth, HMOs, insurers, provider pages, product surfaces, source roles, freshness, or authority boundaries without medical advice or coverage decisions.
---

# Coverage Source Research

Use this skill to find, classify, and summarize public sources for a Philippine
health coverage research question.

## Input Contract

Required inputs:
- user research query

Optional inputs:
- entity name
- source type
- freshness requirement
- source URL to classify

Artifact dependencies:
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/product-catalog/philippines-health-coverage-product-catalog.json`

Source freshness expectations:
- State `last_checked_at` from product artifacts.
- Say when current public-source verification is required before external use.

Stop conditions:
- Stop on PHI, patient documents, patient records, or patient-context workflows.
- Stop on medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, or purchase
  recommendations.
- Treat purchase recommendations as blocked decisions.
- Stop if the requested source freshness cannot be verified from available
  public sources.

## Process

1. Load the source atlas first.
2. Identify whether each source is regulator, public payer, provider-published,
   insurer-published, HMO-published, or workflow evidence.
3. Use the registry and product catalog only to ground entity and product
   references.
4. Separate what a source can prove from what it can only describe.
5. Return next questions for human verification.

## Output Contract

Return the shared fields:

- `query`
- `sources_used`
- `confidence_boundary`
- `human_review_required`
- `blocked_decisions`
- `next_questions`

Add source-role notes when useful. Keep the output educational and
source-grounded.
