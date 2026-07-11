# Workflow Contracts

Every v2 skill must define its input contract, decision contract, stop
conditions, artifact dependencies, and output contract in `SKILL.md`.

Read `coverage-research-packet.md` before producing or changing output.

## Shared Input Contract

Each skill must state:

- required inputs
- optional inputs
- artifact dependencies
- source freshness expectations
- stop conditions
- output path or handoff behavior when artifacts are written

## Shared Decision Contract

Each skill must explicitly choose one action:

- use adequate loaded artifacts
- ask one necessary clarifying question
- search public sources when the skill owns source-heavy work
- hand off to `coverage-source-research`
- refuse a blocked decision and prepare a human-review handoff

When recording the decision, use one exact value: `use-loaded-artifacts`,
`ask-one-clarifying-question`, `search-public-sources`,
`handoff-to-source-research`, or `refuse-and-handoff`.

## Shared Output Contract

Every skill must create or update the canonical packet fields:

```json
{
  "query": "",
  "user_context_level": "beginner",
  "route_taken": [],
  "plain_language_summary": "",
  "entities_or_categories": [],
  "sources_used": [],
  "source_freshness": {},
  "confidence_boundary": "",
  "evidence_gaps": [],
  "blocked_decisions": [],
  "human_review_required": true,
  "recommended_human_reviewer": [],
  "handoff_packet": {},
  "user_next_step": "",
  "next_questions": [],
  "skill_specific_sections": {}
}
```

Skills must put job-specific fields under `skill_specific_sections`. They must
not remove, rename, or fork shared fields. Put those fields directly under
`skill_specific_sections`; do not add a skill-name wrapper.

## Source Fields

Use `sources_used` for public source evidence only. Include source role,
source URL when available, local artifact path when relevant, and any
freshness limitation.

## Confidence Boundary

Use `confidence_boundary` to state what the sources can and cannot prove. A
provider page can describe a product surface. It cannot prove regulator
authorization unless paired with an authority source.

## ECC Concepts

- **Workflow contract:** every skill follows the same decision and update rules.
- **Input contract:** required inputs and safe context prevent improvisation.
- **Output artifact:** every route produces one inspectable packet.
- **Handoff:** unresolved work transfers with evidence and reviewer questions.
- **Eval gate:** structured fixtures verify contracts before release.
