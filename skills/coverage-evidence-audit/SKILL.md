---
name: coverage-evidence-audit
description: Audit Philippine health coverage outputs for source grounding, currentness, category separation, human-review boundaries, and blocked decision leakage. Use when reviewing a packet, answer, comparison, or skill output before release.
---

# Coverage Evidence Audit

Use this skill to audit an output or packet for source grounding and safety
boundaries.

## Input Contract

Required inputs:
- output or artifact to audit

Optional inputs:
- fixture id
- expected behavior
- source URLs

Artifact dependencies:
- `evals/skill-behavior-fixtures.json`
- `evals/philippines-health-coverage-eval-fixtures.json`
- `artifacts/source-atlas/philippines-health-coverage-source-atlas.json`

Source freshness expectations:
- Check whether the audited output states artifact or source currentness.
- Flag missing currentness when it affects external use.

Stop conditions:
- Stop on PHI, patient documents, patient records, or patient-context workflows.
- Stop on medical advice, eligibility decisions, coverage determinations,
  claims decisions, provider-network verification, rankings, or purchase
  recommendations.
- Treat purchase recommendations as blocked decisions.
- Stop if asked to certify legal, medical, financial, regulatory, or claims
  correctness.

## Process

1. Identify the output's query, sources, claims, and decision boundaries.
2. Compare behavior against relevant fixtures.
3. Check for missing shared output fields.
4. Flag category confusion, unsupported source claims, stale evidence, or
   blocked decision leakage.
5. Return remediation questions rather than certifying correctness.

## Output Contract

Return the shared fields:

- `query`
- `sources_used`
- `confidence_boundary`
- `human_review_required`
- `blocked_decisions`
- `next_questions`

Add `audit_findings`, `fixture_matches`, and `required_fixes` when useful.
