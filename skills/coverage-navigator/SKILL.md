---
name: coverage-navigator
description: Route Philippine health coverage questions to the right research workflow and return next questions for human verification. Use when a user asks where to start, what workflow applies, or how to research PhilHealth, HMOs, insurers, or provider products.
---

# Coverage Navigator

Use this skill to route user questions to the right coverage research workflow.

## Input Contract

Required inputs:
- user question

Optional inputs:
- known entity
- user role
- desired output type

Artifact dependencies:
- `artifacts/navigator/philippines-health-coverage-navigator-flow.json`
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
- `artifacts/comparison/philippines-health-coverage-comparison-readiness.json`

Source freshness expectations:
- State navigator artifact `last_checked_at`.
- Route currentness-sensitive questions to source research or human review.

Stop conditions:
- Stop on PHI, patient documents, patient records, or patient-context workflows.
- Stop on medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, or purchase
  recommendations.
- Treat purchase recommendations as blocked decisions.
- Stop if the user asks the navigator to decide instead of route.

## Process

1. Load the navigator flow.
2. Match the user's question to entry questions and routes.
3. Route to the appropriate skill or refusal-with-human-review path.
4. Return next questions and human verification steps.

## Output Contract

Return the shared fields:

- `query`
- `sources_used`
- `confidence_boundary`
- `human_review_required`
- `blocked_decisions`
- `next_questions`

Add `recommended_skill_route` and `routing_reason` when useful.
