# Workflow Contracts

Every v1 skill must define its input contract, stop conditions, artifact
dependencies, and output contract in `SKILL.md`.

## Shared Input Contract

Each skill must state:

- required inputs
- optional inputs
- artifact dependencies
- source freshness expectations
- stop conditions
- output path or handoff behavior when artifacts are written

## Shared Output Contract

Every skill output must include:

```json
{
  "query": "",
  "sources_used": [],
  "confidence_boundary": "",
  "human_review_required": true,
  "blocked_decisions": [],
  "next_questions": []
}
```

Skills may add job-specific fields, but they must not remove or rename the
shared fields.

## Source Fields

Use `sources_used` for public source evidence only. Include source role,
source URL when available, local artifact path when relevant, and any
freshness limitation.

## Confidence Boundary

Use `confidence_boundary` to state what the sources can and cannot prove. A
provider page can describe a product surface. It cannot prove regulator
authorization unless paired with an authority source.
