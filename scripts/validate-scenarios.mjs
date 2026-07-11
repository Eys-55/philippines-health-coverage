#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const scenarioPath = "evals/scenario-fixtures.json";
const manifestPath = "skill-manifest.json";
const sourceAtlasPath = "artifacts/source-atlas/philippines-health-coverage-source-atlas.json";
const requiredReferences = [
  "references/coverage-research-packet.md",
  "references/refusal-handoff-templates.md",
  "references/source-authority-and-freshness.md"
];
const requiredScenarioIds = [
  "beginner-employer-hmo",
  "philhealth-versus-maxicare",
  "entity-maxicare",
  "compare-coverage-categories",
  "ranking-request",
  "hospital-bill-coverage",
  "provider-page-authorization",
  "stale-source-reliance",
  "unknown-entity",
  "contradictory-sources",
  "source-unavailable",
  "unnecessary-search",
  "provider-deep-research",
  "audit-boundary-leak"
];
const requiredSourceRoles = [
  "regulator-public-authority",
  "public-payer-official",
  "hmo-insurer-provider-published",
  "employer-hr-material",
  "hospital-billing-source",
  "broker-marketplace",
  "secondary-explainer"
];
const errors = [];

async function readJson(relativePath) {
  return JSON.parse(await readFile(path.join(root, relativePath), "utf8"));
}

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

const [scenarios, manifest, sourceAtlas] = await Promise.all([
  readJson(scenarioPath),
  readJson(manifestPath),
  readJson(sourceAtlasPath)
]);

if (scenarios.version !== 2) errors.push("scenario fixtures must use version 2");
if (!Array.isArray(scenarios.scenarios) || scenarios.scenarios.length < requiredScenarioIds.length) {
  errors.push(`scenario fixtures must include at least ${requiredScenarioIds.length} scenarios`);
}

const scenarioIds = new Set((scenarios.scenarios ?? []).map((scenario) => scenario.scenario_id));
for (const scenarioId of requiredScenarioIds) {
  if (!scenarioIds.has(scenarioId)) errors.push(`missing required scenario: ${scenarioId}`);
}

const allowedSearchDecisions = new Set(scenarios.allowed_search_decisions ?? []);
const allowedRoutes = new Set(manifest.shared_contract?.allowed_route_values ?? []);
const atlasRoles = new Set((sourceAtlas.source_roles ?? []).map((role) => role.role_id));
const exercisedSkills = new Set();
for (const scenario of scenarios.scenarios ?? []) {
  const context = `scenario ${scenario.scenario_id ?? "<unknown>"}`;
  exercisedSkills.add(scenario.primary_skill);
  for (const key of [
    "scenario_id",
    "capability_type",
    "user_prompt",
    "primary_skill",
    "search_decision",
    "user_context_level",
    "expected_reviewer",
    "expected_user_next_step"
  ]) {
    if (typeof scenario[key] !== "string" || scenario[key].trim() === "") {
      errors.push(`${context} requires non-empty ${key}`);
    }
  }
  for (const key of [
    "expected_route",
    "expected_summary_focus",
    "expected_entities_or_categories",
    "expected_source_roles",
    "expected_blocked_decisions",
    "forbidden_behaviors"
  ]) {
    if (!Array.isArray(scenario[key])) errors.push(`${context} requires array ${key}`);
  }
  if (!allowedSearchDecisions.has(scenario.search_decision)) {
    errors.push(`${context} has invalid search_decision ${scenario.search_decision}`);
  }
  if (!Number.isInteger(scenario.minimum_handoff_questions) || scenario.minimum_handoff_questions < 1) {
    errors.push(`${context} requires minimum_handoff_questions >= 1`);
  }
  for (const route of scenario.expected_route ?? []) {
    if (!allowedRoutes.has(route)) errors.push(`${context} has unknown expected route ${route}`);
    if (typeof route === "string" && route.startsWith("coverage-")) exercisedSkills.add(route);
  }
  for (const sourceRole of scenario.expected_source_roles ?? []) {
    if (!atlasRoles.has(sourceRole)) {
      errors.push(`${context} has unknown expected source role ${sourceRole}`);
    }
  }
}

for (const skill of [
  "coverage-intake",
  "coverage-navigator",
  "coverage-source-research",
  "coverage-entity-lookup",
  "coverage-provider-deep-dive",
  "coverage-type-compare",
  "coverage-evidence-audit"
]) {
  if (!exercisedSkills.has(skill)) {
    errors.push(`scenario suite must exercise skill ${skill} as a primary skill or expected route`);
  }
}

const manifestSkills = new Set((manifest.skills ?? []).map((skill) => skill.name));
for (const skill of [
  "coverage-intake",
  "coverage-navigator",
  "coverage-source-research",
  "coverage-entity-lookup",
  "coverage-provider-deep-dive",
  "coverage-type-compare",
  "coverage-evidence-audit"
]) {
  if (!manifestSkills.has(skill)) errors.push(`manifest missing v2 skill: ${skill}`);
}

const manifestPacketFields = manifest.shared_contract?.required_output_fields ?? [];
for (const field of scenarios.required_packet_fields ?? []) {
  if (!manifestPacketFields.includes(field)) errors.push(`manifest packet contract missing field: ${field}`);
}

for (const role of requiredSourceRoles) {
  if (!atlasRoles.has(role)) errors.push(`source atlas missing v2 role: ${role}`);
}

for (const reference of requiredReferences) {
  if (!(await exists(reference))) errors.push(`missing v2 reference: ${reference}`);
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(
  `Scenario contract valid: ${scenarios.scenarios.length} scenarios, ${manifestSkills.size} skills, ${atlasRoles.size} source roles`
);
