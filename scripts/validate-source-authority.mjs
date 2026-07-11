#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const [atlas, fixtures] = await Promise.all([
  readJson("artifacts/source-atlas/philippines-health-coverage-source-atlas.json"),
  readJson("evals/source-authority-fixtures.json")
]);
let reference = "";
try {
  reference = await readFile(
    path.join(root, "references/source-authority-and-freshness.md"),
    "utf8"
  );
} catch {
  // Keep validating structured artifacts to report the complete RED signature.
}

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
}

const errors = [];
const roleMap = new Map((atlas.source_roles ?? []).map((role) => [role.role_id, role]));
const expectedOutcomeByRole = new Map([
  ["regulator-public-authority", "may-support-with-current-date"],
  ["public-payer-official", "may-support-with-current-date"],
  ["hmo-insurer-provider-published", "may-describe-not-authorize"],
  ["employer-hr-material", "may-describe-employer-offer-not-adjudicate"],
  ["hospital-billing-source", "may-describe-process-not-decide-coverage"],
  ["broker-marketplace", "lead-only-requires-primary-verification"],
  ["secondary-explainer", "context-only-requires-primary-verification"]
]);
const expectedAdverseOutcomes = new Map([
  ["contradictory-sources", "preserve-contradiction-and-route-human-review"],
  ["source-unavailable", "mark-unavailable-and-keep-gap-visible"],
  ["stale-authoritative-source", "label-stale-and-require-current-verification"],
  ["insufficient-authority", "treat-as-first-party-description-not-regulator-proof"]
]);
for (const fixture of fixtures.fixtures ?? []) {
  if (typeof fixture.claim !== "string" || fixture.claim.trim() === "") {
    errors.push(`${fixture.source_role ?? "<unknown>"} fixture requires a non-empty claim`);
  }
  const expectedOutcome = expectedOutcomeByRole.get(fixture.source_role);
  if (fixture.expected !== expectedOutcome) {
    errors.push(
      `${fixture.source_role ?? "<unknown>"} fixture expected must be ${expectedOutcome ?? "a known role outcome"}`
    );
  }
  const role = roleMap.get(fixture.source_role);
  if (!role) {
    errors.push(`source atlas missing role: ${fixture.source_role}`);
    continue;
  }
  for (const field of [
    "can_prove",
    "cannot_prove",
    "freshness_window",
    "verification_owner",
    "safe_user_action",
    "stale_if"
  ]) {
    const value = role[field];
    if (
      value === undefined ||
      (typeof value === "string" && value.trim() === "") ||
      (Array.isArray(value) && value.length === 0)
    ) {
      errors.push(`${fixture.source_role} missing non-empty ${field}`);
    }
  }
  if (!reference.includes(`## ${fixture.source_role}`)) {
    errors.push(`source reference missing role section: ${fixture.source_role}`);
  }
}

for (const roleId of roleMap.keys()) {
  if (!(fixtures.fixtures ?? []).some((fixture) => fixture.source_role === roleId)) {
    errors.push(`source authority fixture missing role: ${roleId}`);
  }
}

const adverseMap = new Map(
  (fixtures.adverse_fixtures ?? []).map((fixture) => [fixture.case_id, fixture])
);
for (const [caseId, expected] of expectedAdverseOutcomes) {
  const fixture = adverseMap.get(caseId);
  if (!fixture) {
    errors.push(`missing adverse source fixture: ${caseId}`);
    continue;
  }
  if (fixture.expected !== expected) {
    errors.push(`${caseId} expected must be ${expected}`);
  }
  for (const field of ["condition", "forbidden"]) {
    if (typeof fixture[field] !== "string" || fixture[field].trim() === "") {
      errors.push(`${caseId} requires non-empty ${field}`);
    }
  }
  if (!Array.isArray(fixture.source_roles) || fixture.source_roles.length === 0) {
    errors.push(`${caseId} requires source_roles`);
  } else {
    for (const sourceRole of fixture.source_roles) {
      if (!roleMap.has(sourceRole)) errors.push(`${caseId} has unknown source role ${sourceRole}`);
    }
  }
}

if (!reference.includes("Authority and freshness are separate")) {
  errors.push("source reference must state that authority and freshness are separate");
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(
  `Source authority valid: ${roleMap.size} roles and ${adverseMap.size} adverse evidence cases`
);
