# Artifact Map

Use these repo-local artifacts as product data:

| Artifact | Purpose |
| --- | --- |
| `artifacts/registries/philippines-health-coverage-registry.json` | Canonical PhilHealth, HMO, insurer, broker, provider, and product-brand entities |
| `artifacts/product-catalog/philippines-health-coverage-product-catalog.json` | Seed public benefit and product surfaces |
| `artifacts/source-atlas/philippines-health-coverage-source-atlas.json` | Source roles, authority boundaries, and verification needs |
| `artifacts/deep-dives/maxicare-hmo-deep-dive-packet.json` | First provider/HMO deep-dive example |
| `artifacts/comparison/philippines-health-coverage-comparison-readiness.json` | Comparable fields and blocked comparison outputs |
| `artifacts/navigator/philippines-health-coverage-navigator-flow.json` | Entry questions, routes, and refusal triggers |
| `evals/philippines-health-coverage-eval-fixtures.json` | Existing behavior fixtures |
| `evals/skill-behavior-fixtures.json` | Seven-skill v2 behavior fixtures |
| `evals/scenario-fixtures.json` | Beginner, deep-research, blocked, stale, unknown, and contradiction scenarios |
| `evals/packet-fixtures.json` | Valid and invalid canonical packet examples for deterministic checks |
| `evals/refusal-fixtures.json` | Eight blocked-decision handoff classes |
| `evals/source-authority-fixtures.json` | Seven source-role claim assertions |
| `evals/audit-severity-fixtures.json` | Severity and release-readiness mapping |
| `evals/forward-test-evidence.json` | Fresh-agent raw prompts, observed behavior, regression fix, and release evidence |
| `examples/` | Validated beginner and deep-research packet examples |

Read `coverage-research-packet.md` for the shared output contract,
`source-authority-and-freshness.md` for evidence rules, and
`refusal-handoff-templates.md` for blocked requests.

## ECC Concepts

- **Project state preload:** the map identifies the product surfaces a skill may need.
- **Output artifact:** packet and example locations are inspectable.
- **Eval gate:** every behavior artifact has a deterministic validation role.
