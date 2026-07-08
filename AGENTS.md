# AGENTS.md

This repository is the standalone `philippines-health-coverage` workflow
product. It provides public-source research skills for Philippine health
coverage literacy.

## Product Boundary

Use this repo to research PhilHealth, HMOs, insurers, product surfaces, source
evidence, comparison readiness, navigator routing, and evidence quality.

This repo is self-contained. Runtime use must not depend on any manufacturing
repo, project tracker, or external workflow-foundry path.

## Safety Boundary

Keep all outputs educational and source-grounded.

Do not provide:

- medical advice, diagnosis, treatment advice, or clinical recommendations
- PHI handling, patient records, patient documents, or patient-context workflows
- eligibility decisions
- coverage determinations
- claims decisions
- provider-network verification
- product rankings
- purchase recommendations

When a user asks for a blocked decision, refuse the decision and return source
evidence, confidence boundaries, human-review steps, and next questions.

## Skill Surface

The canonical runtime surface is `skills/`.

Available v1 skills:

- `coverage-source-research`
- `coverage-entity-lookup`
- `coverage-provider-deep-dive`
- `coverage-type-compare`
- `coverage-navigator`
- `coverage-evidence-audit`

Each skill must keep an explicit input contract and the shared output contract
documented in `references/workflow-contracts.md`.

## Artifact Policy

Use `artifacts/` as product data. Use `evals/` for fixtures and expected
behaviors. Use `references/` for explanatory material that skills load only
when needed. Use `scripts/` for deterministic validation and package checks.

## Validation

Run these checks before release:

```bash
npm run validate
npm pack --dry-run --json
```
