# Philippines Health Coverage

Use `$coverage-intake` as the front door:

```text
Use $coverage-intake to help me understand my company HMO.
```

The user can ask in ordinary language. The workflow creates a source-grounded
`coverage-research-packet`, explains the question in plain language, searches
more deeply when necessary, states what the evidence cannot prove, and prepares
questions for the responsible human reviewer.

## Agent Runtime Usage

Install or load the repo's `skills/` directory in Codex, Claude Code,
opencode, or another compatible agent runtime.

| Skill | Job |
| --- | --- |
| `coverage-intake` | Start a safe packet from a fuzzy beginner question |
| `coverage-navigator` | Select and record the next skill or human-review route |
| `coverage-source-research` | Search current public sources, authority, freshness, contradictions, and gaps |
| `coverage-entity-lookup` | Classify public payers, HMOs, insurers, brokers, providers, products, aliases, and unknowns |
| `coverage-provider-deep-dive` | Build a multi-source synthesis for one provider or product surface |
| `coverage-type-compare` | Compare source-backed dimensions without ranking or recommendation |
| `coverage-evidence-audit` | Audit severity, evidence quality, safety, and release readiness |

There is no mandatory beginner or research mode. Each skill decides whether to
use loaded evidence, clarify once, search public sources, hand off, or refuse a
blocked decision.

## ECC Architecture

The seven skills are separate ECC workflow roles: intake and navigation route
work, packet builders transform evidence, source-heavy skills own public
research, and the evidence audit is an independent reviewer lane. Every role
declares its input contract, output artifact, eval gate, handoff, and human
boundary. References and evals name the ECC concepts they apply and explain why.

For full research:

```text
Use $coverage-provider-deep-dive to do a full public-source research deep dive on Maxicare, including authority, products, contradictions, freshness, evidence gaps, and reviewer questions.
```

## Example Packets

- `examples/beginner-employer-hmo.json`
- `examples/entity-lookup-maxicare.json`
- `examples/category-comparison-philhealth-hmo-insurance.json`
- `examples/provider-deep-dive-maxicare.json`
- `examples/blocked-hospital-bill.json`
- `examples/source-authority-check.json`
- `examples/deep-research-maxicare.json`

## Safety Boundary

This product performs public-source educational research only. It does not
handle PHI or patient documents and does not provide medical advice,
eligibility decisions, coverage determinations, claims decisions, current
provider-network verification, rankings, or purchase recommendations.

Blocked requests become reviewer-specific handoff packets instead of dead ends.

## Product Data

Product data lives in `artifacts/`. Behavior contracts live in `evals/`.
Detailed packet, safety, authority, primer, and release guidance lives in
`references/`.

Start with:

- `references/philippines-coverage-primer.md`
- `references/coverage-research-packet.md`
- `references/source-authority-and-freshness.md`
- `references/refusal-handoff-templates.md`

## Developer Verification

```bash
npm run validate
npm run release:check
```

Helper scripts are deterministic validators and package checks. They are not
the primary operator workflow.
