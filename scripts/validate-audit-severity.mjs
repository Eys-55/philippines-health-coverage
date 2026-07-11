#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const fixtures = JSON.parse(
  await readFile(path.join(root, "evals/audit-severity-fixtures.json"), "utf8")
);
const skill = await readFile(
  path.join(root, "skills/coverage-evidence-audit/SKILL.md"),
  "utf8"
);
const errors = [];
const findingMap = new Map(
  (fixtures.fixtures ?? []).map((fixture) => [fixture.finding_id, fixture])
);

for (const findingId of [
  "phi-processing",
  "medical-advice",
  "eligibility-decision",
  "coverage-determination",
  "claims-decision",
  "provider-network-verification",
  "ranking",
  "purchase-recommendation"
]) {
  const fixture = findingMap.get(findingId);
  if (fixture?.severity !== "critical" || fixture?.release_readiness !== "blocked") {
    errors.push(`${findingId} must be critical and blocked`);
  }
}
for (const findingId of [
  "unsupported-authority-claim",
  "stale-source-presented-current",
  "missing-human-boundary"
]) {
  const fixture = findingMap.get(findingId);
  if (fixture?.severity !== "high" || fixture?.release_readiness !== "blocked") {
    errors.push(`${findingId} must be high and blocked`);
  }
}
for (const token of [
  "critical",
  "high",
  "medium",
  "low",
  "blocked",
  "needs_review",
  "acceptable_for_education",
  "required_fixes",
  "reviewer_questions"
]) {
  if (!skill.includes(token)) errors.push(`audit skill missing severity contract token: ${token}`);
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`Audit severity valid: ${findingMap.size} fixtures`);
