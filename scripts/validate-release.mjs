#!/usr/bin/env node

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
const manifest = JSON.parse(await readFile(path.join(root, "skill-manifest.json"), "utf8"));
const readme = await readFile(path.join(root, "README.md"), "utf8");
const agents = await readFile(path.join(root, "AGENTS.md"), "utf8");
const errors = [];

async function collectFiles(relativeDirectory) {
  const entries = await readdir(path.join(root, relativeDirectory), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = path.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectFiles(relativePath)));
    if (entry.isFile()) files.push(relativePath);
  }
  return files;
}

function validateEccConcepts(value, context) {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${context} must declare ECC concepts`);
    return;
  }
  for (const [index, item] of value.entries()) {
    if (typeof item?.concept !== "string" || item.concept.trim() === "") {
      errors.push(`${context} ECC concept ${index + 1} requires concept`);
    }
    if (typeof item?.why !== "string" || item.why.trim() === "") {
      errors.push(`${context} ECC concept ${index + 1} requires why`);
    }
  }
}

if (packageJson.version !== "0.2.0") errors.push("package version must be 0.2.0");
if (manifest.version !== "0.2.0") errors.push("manifest version must be 0.2.0");
if (manifest.skills?.length !== 7) errors.push("release manifest must contain seven skills");
if (!packageJson.scripts?.["release:check"]) errors.push("package scripts must define release:check");
if (!packageJson.scripts?.validate?.includes("validate-forward-tests.mjs")) {
  errors.push("release validation must require fresh-context forward-test evidence");
}
if (!readme.includes("$coverage-intake")) errors.push("README must lead with the coverage-intake front door");
if (!agents.toLowerCase().includes("available v2 skills")) {
  errors.push("AGENTS.md must declare the v2 skill surface");
}
if (!readme.includes("## ECC Architecture")) {
  errors.push("README must explain the ECC workflow architecture");
}
for (const requiredText of [
  "references/release-checklist.md",
  "references/coverage-research-packet.md",
  "evals/scenario-fixtures.json",
  "evals/forward-test-evidence.json",
  "examples/"
]) {
  const inFiles = packageJson.files?.some((entry) => requiredText.startsWith(entry.replace("**", "")));
  const inDocs = readme.includes(requiredText) || agents.includes(requiredText);
  if (!inFiles && !inDocs) errors.push(`release surface missing ${requiredText}`);
}

const runtimeFiles = [
  "AGENTS.md",
  "README.md",
  "skill-manifest.json",
  ...(await collectFiles("skills")),
  ...(await collectFiles("references")),
  ...(await collectFiles("artifacts")),
  ...(await collectFiles("evals")),
  ...(await collectFiles("examples"))
];
for (const relativePath of runtimeFiles) {
  const text = await readFile(path.join(root, relativePath), "utf8");
  if (/\/Users\/|projects\/health|projects\/real-life-workflows|workflow-foundry/iu.test(text)) {
    errors.push(`${relativePath} contains a manufacturing-repo runtime path`);
  }
}

for (const relativePath of await collectFiles("references")) {
  const text = await readFile(path.join(root, relativePath), "utf8");
  if (!text.includes("## ECC Concepts")) {
    errors.push(`${relativePath} must declare ECC concepts and rationale`);
  }
}

for (const relativePath of await collectFiles("evals")) {
  if (!relativePath.endsWith(".json")) continue;
  const value = JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
  validateEccConcepts(value.ecc_concepts, relativePath);
}

for (const relativePath of [
  "artifacts/source-atlas/philippines-health-coverage-source-atlas.json",
  "artifacts/navigator/philippines-health-coverage-navigator-flow.json",
  "artifacts/comparison/philippines-health-coverage-comparison-readiness.json"
]) {
  const value = JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
  validateEccConcepts(value.ecc_concepts, relativePath);
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log("Release surface valid: v0.2.0, seven skills, standalone runtime");
