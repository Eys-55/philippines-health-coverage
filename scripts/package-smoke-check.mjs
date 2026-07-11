#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const errors = [];
const requiredTopLevel = [
  "AGENTS.md",
  "README.md",
  "package.json",
  "skill-manifest.json",
  "references/workflow-contracts.md",
  "references/safety-boundaries.md",
  "references/artifact-map.md",
  "references/coverage-research-packet.md",
  "references/refusal-handoff-templates.md",
  "references/source-authority-and-freshness.md",
  "references/philippines-coverage-primer.md",
  "references/release-checklist.md",
  "evals/v1-baseline.json",
  "evals/packet-fixtures.json",
  "evals/refusal-fixtures.json",
  "evals/source-authority-fixtures.json",
  "evals/audit-severity-fixtures.json",
  "evals/skill-behavior-fixtures.json",
  "evals/philippines-health-coverage-eval-fixtures.json",
  "evals/scenario-fixtures.json",
  "scripts/validate-artifacts.mjs",
  "scripts/packet-contract.mjs",
  "scripts/validate-skill-contracts.mjs",
  "scripts/validate-scenarios.mjs",
  "scripts/validate-packets.mjs",
  "scripts/validate-refusals.mjs",
  "scripts/validate-source-authority.mjs",
  "scripts/validate-audit-severity.mjs",
  "scripts/validate-examples.mjs",
  "scripts/validate-release.mjs",
  "scripts/package-smoke-check.mjs"
];

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

for (const file of requiredTopLevel) {
  if (!(await exists(file))) errors.push(`${file} is missing`);
}

const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const manifest = JSON.parse(await readFile(path.join(root, "skill-manifest.json"), "utf8"));

if (packageJson.name !== "philippines-health-coverage") {
  errors.push("package.json name must be philippines-health-coverage");
}
if (manifest.runtime_boundary.depends_on_foundry_paths !== false) {
  errors.push("manifest must declare no foundry runtime dependency");
}
if (manifest.runtime_boundary.depends_on_real_life_workflows !== false) {
  errors.push("manifest must declare no real-life-workflows runtime dependency");
}
if (!Array.isArray(manifest.skills) || manifest.skills.length !== 7) {
  errors.push("manifest must list exactly seven v2 skills");
}

for (const skill of manifest.skills ?? []) {
  for (const file of [skill.path, skill.interface]) {
    if (!(await exists(file))) errors.push(`${file} is missing`);
  }
  for (const artifactPath of skill.artifact_dependencies ?? []) {
    if (!(await exists(artifactPath))) errors.push(`${skill.name} dependency is missing: ${artifactPath}`);
  }
}

const readme = await readFile(path.join(root, "README.md"), "utf8");
if (!readme.includes("Agent Runtime Usage")) {
  errors.push("README must lead with agent runtime usage");
}
if (!readme.includes("Developer Verification")) {
  errors.push("README must separate helper scripts under developer verification");
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`Package surface valid: ${manifest.skills.length} skills and ${requiredTopLevel.length} required support files`);
