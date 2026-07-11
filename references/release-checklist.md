# Release Checklist

Read this checklist before publishing or packaging a standalone release.

## Automated Gate

Run:

```bash
npm run release:check
```

The gate must verify:

- product artifact shape and repo-local references
- the 16-field packet contract
- all eight refusal-to-handoff classes
- all seven source-authority roles
- all 14 scenario contracts
- all 16 audit-severity fixtures
- fresh-context forward-test evidence for all five required capabilities and the closed beginner-routing regression
- all seven skill contracts and interface files
- all seven example packets
- package surface and dry-run contents
- absence of manufacturing-repo runtime paths

## Human Reviewer Gate

Review:

- plain-language usefulness for a beginner
- source-to-claim fit for material statements
- unresolved contradictions and unavailable sources
- high-stakes boundary wording
- reviewer roles and next questions
- whether any source requires a current refresh
- whether the raw-prompt forward-test observations support the recorded pass result

Do not release with unresolved `critical` or `high` audit findings. Use
`acceptable_for_education` only when automated checks pass and the output
still preserves human-review boundaries.

## Standalone Boundary

The package may contain only self-contained skills, references, product
artifacts, evals, examples, and deterministic validators. It must not require a
manufacturing tracker, dependency-project path, quarantined source file, or
absolute local path at runtime.

## ECC Concepts

- **Eval gate:** release requires complete, current verification evidence.
- **Reviewer lane:** open-ended quality and high-stakes interpretation remain human-reviewed.
- **Output artifact:** examples and package contents demonstrate the shipped contract.
- **Project state preload:** the gate inspects every required product surface.
- **Human boundary:** automation cannot approve personal healthcare decisions.
