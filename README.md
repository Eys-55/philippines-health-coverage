# Philippines Health Coverage

Standalone public-source workflow skills for researching Philippine health
coverage. The repo focuses on PhilHealth, HMOs, insurers, source evidence,
comparison readiness, provider/product deep dives, navigator routing, and
evidence quality.

## Agent Runtime Usage

Use the skills directly from an agent runtime such as Codex, Claude Code,
opencode, or another compatible skill loader.

Available v1 skills:

| Skill | Job |
| --- | --- |
| `coverage-source-research` | Find and classify public sources for a health coverage research question |
| `coverage-entity-lookup` | Identify PhilHealth, HMO, insurer, broker, provider, product brand, or unknown entities |
| `coverage-provider-deep-dive` | Build an educational deep dive for one HMO, insurer, or provider surface |
| `coverage-type-compare` | Compare categories and normalized fields without ranking or recommending |
| `coverage-navigator` | Route user questions to the right coverage research workflow |
| `coverage-evidence-audit` | Audit outputs for source grounding, currentness, and boundary leakage |

Example runtime prompts:

```text
Use $coverage-entity-lookup to identify whether "Maxicare" is an HMO, insurer, provider, product brand, or unknown.
```

```text
Use $coverage-type-compare to compare PhilHealth, HMOs, and private health insurance without ranking or recommending.
```

## Product Data

Product data lives in `artifacts/`:

- canonical registry
- product catalog
- source atlas
- Maxicare deep-dive packet
- comparison-readiness matrix
- navigator flow

Eval fixtures live in `evals/`. Deterministic validators live in `scripts/`.

## Safety Boundary

This repo supports public-source educational research only. It does not handle
PHI, patient documents, medical advice, eligibility decisions, coverage
determinations, claims decisions, provider-network verification, rankings, or
purchase recommendations.

## Install

For local package testing:

```bash
npm install ./philippines-health-coverage
```

Agent runtimes can discover skills through:

```text
skill-manifest.json
skills/<skill-name>/SKILL.md
skills/<skill-name>/agents/openai.yaml
```

## Developer Verification

```bash
npm run validate
npm pack --dry-run --json
```
