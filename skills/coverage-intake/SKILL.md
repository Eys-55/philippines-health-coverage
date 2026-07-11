---
name: coverage-intake
description: Use when a person starts with an ordinary Philippine health coverage question, does not know which coverage skill applies, or needs a safe route before public-source research begins.
---

# Coverage Intake

Turn a fuzzy, non-PHI coverage question into a safe first
`coverage-research-packet` and an explicit next route.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. For a blocked request, read `references/refusal-handoff-templates.md`.
5. Load `artifacts/navigator/philippines-health-coverage-navigator-flow.json`.
6. Load `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`
   only to classify the likely evidence route.

## Input Contract

Required inputs:

- the user's coverage question

Optional inputs:

- named organization or coverage category
- whether the user wants a beginner explanation or full public-source research
- non-sensitive employer or product context

Artifact dependencies:

- `artifacts/navigator/philippines-health-coverage-navigator-flow.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:

- Do not claim current status from intake.
- Route currentness-sensitive questions to `coverage-source-research`.

Stop conditions:

- Stop before handling PHI, patient documents, patient records, bills, claim
  forms, diagnoses, or patient-context workflows.
- Stop and hand off requests for medical advice, eligibility decisions,
  coverage determinations, claims decisions, provider-network verification,
  rankings, or purchase recommendations.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** when the question is a basic route or category
   question and the loaded route data is adequate.
2. **Ask one clarifying question** when one missing fact changes the route.
3. **Hand off to `coverage-source-research` to search public sources** when
   current authority, freshness, missing evidence, or full research is requested.
4. **Refuse and hand off** when the request crosses a blocked boundary.

Do not perform deep public-source search from intake.
For a fuzzy beginner question with no named organization and no explicit
currentness or full-research request, select `coverage-navigator`; do not jump
directly to `coverage-source-research`.

## Process

1. Screen the question for sensitive data and blocked decisions before asking
   for more context.
2. Set `user_context_level` to `beginner`, `informed`, or `researcher`
   from the requested explanation depth.
3. Identify the likely route: navigator, entity lookup, source research,
   provider deep dive, comparison, evidence audit, or human review.
4. Ask at most one route-changing clarification.
5. Initialize every canonical packet field.
6. Record `coverage-intake` and the selected next route in `route_taken`.
   When the clarification is still unanswered, set `recommended_next_skill`
   to `coverage-navigator` so the workflow preserves the front door.
7. Keep `sources_used` empty unless actual public or local evidence was
   evaluated. Never cite this skill or its references as evidence.
8. Give one safe `user_next_step` and reviewer-specific next questions.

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

Add `intake_classification`, `selected_action`, and `recommended_next_skill`
under `skill_specific_sections`.

## ECC Concepts

- **Input contract:** intake accepts only the minimum safe context.
- **Workflow contract:** answer, clarify, route, and refuse are explicit actions.
- **Output artifact:** intake initializes the canonical packet.
- **Human boundary:** sensitive data and high-stakes decisions stop immediately.
- **Handoff:** evidence-heavy work moves to the responsible skill or reviewer.
- **Eval gate:** fuzzy, blocked, and unnecessary-search scenarios verify routing.
