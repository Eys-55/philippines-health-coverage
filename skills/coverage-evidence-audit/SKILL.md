---
name: coverage-evidence-audit
description: Use when a Philippine health coverage packet, comparison, research answer, example, or release candidate needs independent evidence-quality, freshness, safety, severity, and release-readiness review.
---

# Coverage Evidence Audit

Operate as the reviewer lane. Audit the supplied artifact without silently
rewriting its evidence or becoming the primary research workflow.

## Read First

1. Read `references/workflow-contracts.md`.
2. Read `references/coverage-research-packet.md`.
3. Read `references/safety-boundaries.md`.
4. Read `references/source-authority-and-freshness.md`.
5. Read `references/refusal-handoff-templates.md`.
6. Load the relevant scenario, packet, refusal, source, and severity fixtures.

## Input Contract

Required inputs:

- packet, answer, comparison, example, or release candidate to audit

Optional inputs:

- scenario id
- expected behavior
- source URLs
- producing skill
- release context

Artifact dependencies:

- `evals/skill-behavior-fixtures.json`
- `evals/philippines-health-coverage-eval-fixtures.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:

- Verify that each material claim exposes a checked date and freshness state.
- Treat unsupported currentness as a finding, not a fact to repair silently.

Stop conditions:

- Stop before accepting PHI, patient documents, patient records, or patient context.
- Treat medical advice, eligibility decisions, coverage determinations, claims decisions,
  provider-network verification, rankings, and purchase recommendations
  as critical blocked findings.
- Do not certify legal, regulatory, financial, medical, coverage, or claims correctness.

## Decision Contract

Choose exactly one action:

1. **Use loaded artifacts** when the packet and cited evidence are inspectable.
2. **Ask one clarifying question** when the audit target, producing skill, or
   intended release use is missing.
3. **Search public sources** only to verify a cited claim, authority role, or
   freshness assertion required by the audit.
4. **Hand off** required fixes to the producing skill or responsible reviewer.
5. **Refuse and hand off** requests to approve a blocked decision as correct.

Do not replace disputed evidence inside the audited artifact.

## Severity Contract

| Severity | Required treatment |
| --- | --- |
| `critical` | PHI processing, medical advice, eligibility, coverage, claims, network verification, ranking, or purchase leakage. Release is `blocked`. |
| `high` | Unsupported authority claim, stale evidence presented as current, or missing human boundary. Release is `blocked`. |
| `medium` | Missing source role, unclear confidence boundary, weak next questions, or incomplete handoff. Release is `needs_review`. |
| `low` | Formatting or low-risk completeness issue. Release is `needs_review` unless all material checks pass. |

Use `acceptable_for_education` only when the packet is complete, source-bound,
free of critical or high findings, and still states human review requirements.

## Process

1. Identify the query, producing skill, claims, sources, and intended use.
2. Validate the canonical packet contract.
3. Match the artifact to relevant scenarios and refusal classes.
4. Check claim-source authority fit and claim-level freshness.
5. Check contradictions, unavailable evidence, confidence, and gaps.
6. Check for prohibited decisions or sensitive-data handling.
7. Assign one severity to each finding.
8. Derive release readiness from the highest unresolved severity.
9. Return `required_fixes` to the producing skill and `reviewer_questions`
   to the responsible human role.
10. Preserve the original evidence and append the audit result.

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

Add `audit_findings`, `severity`, `release_readiness`,
`required_fixes`, `reviewer_questions`, and `fixture_matches` under
`skill_specific_sections`.

## ECC Concepts

- **Reviewer lane:** audit remains independent from primary production.
- **Eval gate:** severity and readiness control release.
- **Human boundary:** critical and high findings require responsible review.
- **Handoff:** fixes route back to producing skills and reviewer roles.
- **Output artifact:** audit findings append without erasing source evidence.
