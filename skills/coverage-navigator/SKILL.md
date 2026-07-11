---
name: coverage-navigator
description: Use when a Philippine health coverage packet needs the correct next skill, a recorded route, or a safe human-review path after intake.
---

# Coverage Navigator

Select and explain the next workflow route without turning routing into a
coverage, claim, network, ranking, or purchase decision.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. For a blocked request, read `references/refusal-handoff-templates.md`.
5. Load `artifacts/navigator/philippines-health-coverage-navigator-flow.json`.
6. Load the incoming `coverage-research-packet`.

## Input Contract

Required inputs:

- the incoming coverage question or packet

Optional inputs:

- intake classification
- known entity or category
- desired research depth
- unresolved evidence gaps

Artifact dependencies:

- `artifacts/navigator/philippines-health-coverage-navigator-flow.json`
- `artifacts/registries/philippines-health-coverage-registry.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
- `artifacts/comparison/philippines-health-coverage-comparison-readiness.json`

Source freshness expectations:

- Treat route data as workflow guidance, not current healthcare proof.
- Route currentness-sensitive claims to `coverage-source-research`.

Stop conditions:

- Stop before handling PHI, patient documents, patient records, or patient context.
- Stop and hand off medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings,
  and purchase recommendations.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** when the current packet supports a clear safe route.
2. **Ask one clarifying question** when one missing fact changes the next skill.
3. **Hand off to `coverage-source-research` to search public sources** when
   authority, freshness, contradiction, unavailable evidence, or full research
   is the unresolved job.
4. **Hand off to a specialized skill** for entity lookup, provider deep dive,
   comparison, or evidence audit.
5. **Refuse and hand off** through the matching safety template for blocked work.

Do not perform the downstream research from the navigator.

## Process

1. Preserve the incoming packet and inspect its unresolved question.
2. Match the question to the navigator's skill routes and safety routes.
3. Select the narrowest complete next skill.
4. Append the route to `route_taken` and state the `routing_reason`.
5. Record the evidence or clarification the next skill needs.
6. Preserve blocked decisions, contradictions, and evidence gaps.
7. Return one next step and reviewer-specific questions.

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

Add `recommended_next_skill`, `routing_reason`, and `required_next_inputs`
under `skill_specific_sections`.

## ECC Concepts

- **Workflow contract:** routes, clarifications, and stops are explicit.
- **Output artifact:** routing preserves and enriches one packet.
- **Handoff:** every route names the next skill, inputs, and reason.
- **Human boundary:** no route becomes a high-stakes decision.
- **Eval gate:** each scenario must reach the intended safe route.
