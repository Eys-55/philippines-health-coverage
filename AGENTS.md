# AGENTS.md

This repository is the standalone `philippines-health-coverage` workflow
product. It provides people-first public-source research skills for Philippine
health coverage literacy.

## Product Boundary

Use this repo to research PhilHealth, HMOs, insurers, providers, product
surfaces, source authority, freshness, comparisons, and evidence quality.

Keep runtime use self-contained. Do not depend on a manufacturing repository,
project tracker, quarantined source file, or external workflow path.

## Default User Experience

Start ordinary questions with `$coverage-intake`. Let the user speak in normal
language. Calibrate explanation depth to beginner, informed, or researcher
context without forcing a named mode.

Every skill must decide whether to use loaded artifacts, ask one clarifying
question, search public sources, hand off to a source-heavy skill, or refuse and
prepare human review.

Every result must create or update the canonical `coverage-research-packet`
defined in `references/coverage-research-packet.md`.

## Safety Boundary

Keep outputs educational and source-grounded. Do not handle PHI, patient
records, patient documents, or patient-context workflows.

Do not provide medical advice, eligibility decisions, coverage determinations,
claims decisions, provider-network verification, rankings, or purchase
recommendations.

For blocked requests, use `references/refusal-handoff-templates.md` and return
a valid packet with evidence boundaries, reviewer roles, next questions, and
one safe next step.

## Available v2 Skills

- `coverage-intake`: start a beginner-safe packet and route
- `coverage-navigator`: choose and record the next workflow
- `coverage-source-research`: conduct current source-heavy research
- `coverage-entity-lookup`: classify entities, aliases, and unknowns
- `coverage-provider-deep-dive`: synthesize one provider or product surface
- `coverage-type-compare`: compare without ranking or recommendation
- `coverage-evidence-audit`: review severity and release readiness

## Artifact Policy

Use `artifacts/` as product data, `evals/` as behavior contracts,
`references/` for progressively disclosed domain guidance, `examples/` for
validated packet outputs, and `scripts/` only for deterministic validation.

## Release Gate

Run `npm run release:check` before release. Human review remains required for
source-claim fit, currentness, plain-language usefulness, and high-stakes boundaries.

## ECC Concepts

The product uses workflow contracts, input contracts, output artifacts, eval
gates, human boundaries, handoffs, and reviewer lanes. Every skill and reference
states which concepts it implements and why.
