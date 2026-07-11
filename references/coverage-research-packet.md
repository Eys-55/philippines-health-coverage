# Coverage Research Packet

Read this reference before creating, routing, enriching, comparing, or auditing
any Philippine health coverage result.

## Job

Use one `coverage-research-packet` as the shared user result and handoff
artifact across all skills. Preserve valid fields when another skill enriches
the packet. Add job-specific output only under `skill_specific_sections`.

## Field Contract

| Field | Required behavior |
| --- | --- |
| `query` | Preserve the user's safe, non-PHI research question. |
| `user_context_level` | Use `beginner`, `informed`, or `researcher` to calibrate explanation depth. |
| `route_taken` | Record each skill or human-review route in order. |
| `plain_language_summary` | Explain the evidence without advice, decisions, or unexplained jargon. |
| `entities_or_categories` | Name normalized entities and coverage categories in scope. |
| `sources_used` | Record source role, URL, checked date, supported claims, and cannot-prove limits. |
| `source_freshness` | State status, newest checked date, and the claim-level date boundary. |
| `confidence_boundary` | State what the evidence supports and what remains unproved. |
| `evidence_gaps` | Keep missing, contradictory, unavailable, or insufficient evidence visible. |
| `blocked_decisions` | Name every prohibited decision requested or encountered. |
| `human_review_required` | Always remain `true` for external or personal use. |
| `recommended_human_reviewer` | Name reviewer roles rather than a generic disclaimer. |
| `handoff_packet` | Include reason, reviewer roles, questions, documents to request, and data not to submit. |
| `user_next_step` | Give one safe, concrete action. |
| `next_questions` | Ask only questions that narrow public research or prepare human review. |
| `skill_specific_sections` | Store skill-specific structured output without changing shared fields. |

Arrays may be empty only when the field genuinely has no entries. Required
strings must be non-empty. `handoff_packet.questions` must contain at least one
question. Never place PHI, patient documents, or patient-specific facts in the
packet.

Use these exact nested contracts:

```json
{
  "sources_used": [{
    "source_role": "",
    "source_url": null,
    "checked_at": "YYYY-MM-DD",
    "supports": [],
    "cannot_prove": []
  }],
  "source_freshness": {
    "status": "",
    "newest_checked_at": null,
    "claim_boundary": ""
  },
  "handoff_packet": {
    "reason": "",
    "reviewer_roles": [],
    "questions": [],
    "documents_to_request": [],
    "do_not_submit": []
  }
}
```

`source_url` may be `null` when a local evidence artifact is recorded with an
additional `local_artifact_path`. Do not rename the required nested fields.
Set `source_role` to a `role_id` from
`artifacts/source-atlas/philippines-health-coverage-source-atlas.json`. Classify
a local educational artifact as `secondary-explainer` unless the packet is
recording the underlying public source directly.
Do not list skills, workflow references, safety instructions, or other internal
instructions in `sources_used`. If no public or local evidence was evaluated,
use an empty array.

Use only route values declared in `skill-manifest.json`. Put refusal classes,
audit metadata, and other route annotations under `skill_specific_sections`
instead of inventing route suffixes. Put each skill-specific output key directly
under `skill_specific_sections`; do not wrap them in an object named after the
skill.

## Update Rules

1. Preserve the original query unless the user explicitly reframes it.
2. Append routes and sources without silently replacing prior evidence.
3. Recalculate freshness and confidence when a source changes.
4. Preserve contradictions and blocked decisions.
5. Replace a generic reviewer with a more specific role when evidence supports it.
6. Put classification, comparison, deep-dive, routing, or audit output under
   `skill_specific_sections`.

## ECC Concepts

- **Output artifact:** this is the named, inspectable product delivered to the user.
- **Workflow contract:** every skill uses the same field meanings and update rules.
- **Input contract:** an incoming packet constrains what a later skill may change.
- **Handoff:** the packet transfers evidence and unresolved work across skills and reviewers.
- **Human boundary:** blocked decisions and reviewer requirements remain explicit.
- **Eval gate:** packet fixtures and validators reject missing or unsafe structure.
