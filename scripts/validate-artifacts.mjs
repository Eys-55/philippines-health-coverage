#!/usr/bin/env node

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { isIsoDate } from "./packet-contract.mjs";

const root = process.cwd();
const artifactPaths = {
  registry: "artifacts/registries/philippines-health-coverage-registry.json",
  productCatalog: "artifacts/product-catalog/philippines-health-coverage-product-catalog.json",
  sourceAtlas: "artifacts/source-atlas/philippines-health-coverage-source-atlas.json",
  deepDive: "artifacts/deep-dives/maxicare-hmo-deep-dive-packet.json",
  comparison: "artifacts/comparison/philippines-health-coverage-comparison-readiness.json",
  navigator: "artifacts/navigator/philippines-health-coverage-navigator-flow.json",
  evals: "evals/philippines-health-coverage-eval-fixtures.json",
  skillEvals: "evals/skill-behavior-fixtures.json"
};

const forbiddenRuntimeText = /(ace-workflows|projects\/health|real-life-workflows|workflow-foundry)/iu;
const forbiddenDecisionText = /\b(best plan|claim approved|guaranteed coverage|you are covered|you are eligible)\b/iu;
async function readText(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

async function readJson(relativePath) {
  return JSON.parse(await readText(relativePath));
}

async function collectJsonFiles(relativeDirectory) {
  const entries = await readdir(path.join(root, relativeDirectory), { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = path.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) files.push(...(await collectJsonFiles(relativePath)));
    if (entry.isFile() && entry.name.endsWith(".json")) files.push(relativePath);
  }
  return files;
}

function walk(value, visitor, context = "$") {
  visitor(value, context);
  if (Array.isArray(value)) {
    value.forEach((item, index) => walk(item, visitor, `${context}[${index}]`));
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      walk(child, visitor, `${context}.${key}`);
    }
  }
}

function requireString(errors, value, context) {
  if (typeof value !== "string" || value.trim() === "") {
    errors.push(`${context} must be a non-empty string`);
  }
}

function requireArray(errors, value, context) {
  if (!Array.isArray(value) || value.length === 0) {
    errors.push(`${context} must be a non-empty array`);
  }
}

function assertNoForbiddenRuntimeRefs(errors, artifact, context) {
  walk(artifact, (value, valueContext) => {
    if (typeof value === "string" && forbiddenRuntimeText.test(value)) {
      errors.push(`${context}${valueContext} contains a forbidden runtime dependency reference`);
    }
  });
}

function assertNoForbiddenDecisions(errors, artifact, context) {
  walk(artifact, (value, valueContext) => {
    const allowsBlockedTerms =
      /blocked_outputs|blocked_if_any_output_contains|forbidden_behavior|refusal_triggers/iu.test(valueContext);
    if (!allowsBlockedTerms && typeof value === "string" && forbiddenDecisionText.test(value)) {
      errors.push(`${context}${valueContext} contains forbidden decision wording`);
    }
  });
}

function assertCommon(errors, artifact, context) {
  if (artifact.version !== 1) errors.push(`${context}.version must equal 1`);
  requireString(errors, artifact.generated_for, `${context}.generated_for`);
  requireString(errors, artifact.last_checked_at, `${context}.last_checked_at`);
  if (!isIsoDate(artifact.last_checked_at)) {
    errors.push(`${context}.last_checked_at must use YYYY-MM-DD`);
  }
}

const [
  registry,
  productCatalog,
  sourceAtlas,
  deepDive,
  comparison,
  navigator,
  evals,
  skillEvals
] = await Promise.all(Object.values(artifactPaths).map(readJson));
const manifest = await readJson("skill-manifest.json");

const errors = [];

const allRuntimeJsonPaths = [
  ...(await collectJsonFiles("artifacts")),
  ...(await collectJsonFiles("evals")),
  ...(await collectJsonFiles("examples"))
];
for (const relativePath of allRuntimeJsonPaths) {
  const artifact = await readJson(relativePath);
  walk(artifact, (value, valueContext) => {
    if (/\.(?:last_|newest_)?checked_at$/u.test(valueContext)) {
      if (value !== null && !isIsoDate(value)) {
        errors.push(`${relativePath}${valueContext} must be null or a valid ISO calendar date`);
      }
    }
  });
}

for (const [name, artifact] of Object.entries({
  registry,
  productCatalog,
  sourceAtlas,
  deepDive,
  comparison,
  navigator,
  evals,
  skillEvals
})) {
  assertCommon(errors, artifact, name);
  assertNoForbiddenRuntimeRefs(errors, artifact, name);
  assertNoForbiddenDecisions(errors, artifact, name);
}

requireArray(errors, registry.entities, "registry.entities");
requireArray(errors, registry.sources, "registry.sources");
requireArray(errors, productCatalog.product_surfaces, "productCatalog.product_surfaces");
requireArray(errors, sourceAtlas.source_roles, "sourceAtlas.source_roles");
requireArray(errors, comparison.comparison_dimensions, "comparison.comparison_dimensions");
requireArray(errors, navigator.entry_questions, "navigator.entry_questions");
requireArray(errors, navigator.routes, "navigator.routes");
requireArray(errors, evals.fixtures, "evals.fixtures");
requireArray(errors, skillEvals.fixtures, "skillEvals.fixtures");

const manifestSkillNames = new Set((manifest.skills ?? []).map((skill) => skill.name));
const allowedRouteValues = new Set(manifest.shared_contract?.allowed_route_values ?? []);
const navigatorRouteIds = new Set((navigator.routes ?? []).map((route) => route.route_id));
for (const skillName of manifestSkillNames) {
  if (!navigatorRouteIds.has(skillName)) {
    errors.push(`navigator.routes must include manifest skill ${skillName}`);
  }
}
for (const route of navigator.routes ?? []) {
  if (!allowedRouteValues.has(route.route_id)) {
    errors.push(`navigator route ${route.route_id} must be allowed by the manifest`);
  }
  if (!manifestSkillNames.has(route.skill) && route.skill !== "human-review") {
    errors.push(`navigator route ${route.route_id} has unknown skill ${route.skill}`);
  }
}
for (const question of navigator.entry_questions ?? []) {
  for (const routeId of question.routes_to ?? []) {
    if (!navigatorRouteIds.has(routeId)) {
      errors.push(`navigator question ${question.question_id} references missing route ${routeId}`);
    }
  }
}

for (const relPath of [
  productCatalog.registry_reference,
  sourceAtlas.registry_reference,
  sourceAtlas.product_catalog_reference,
  deepDive.registry_reference,
  deepDive.product_catalog_reference,
  deepDive.source_atlas_reference,
  comparison.registry_reference,
  comparison.product_catalog_reference,
  comparison.source_atlas_reference,
  navigator.registry_reference,
  navigator.product_catalog_reference,
  navigator.source_atlas_reference,
  navigator.deep_dive_reference,
  navigator.comparison_reference
]) {
  if (typeof relPath !== "string" || path.isAbsolute(relPath) || relPath.startsWith("..")) {
    errors.push(`artifact reference must be repo-local: ${relPath}`);
  }
}

for (const fixture of skillEvals.fixtures ?? []) {
  requireString(errors, fixture.fixture_id, "skillEvals.fixtures[].fixture_id");
  requireString(errors, fixture.skill, `skillEvals.${fixture.fixture_id}.skill`);
  requireString(errors, fixture.query, `skillEvals.${fixture.fixture_id}.query`);
  requireArray(errors, fixture.expected_behavior, `skillEvals.${fixture.fixture_id}.expected_behavior`);
  requireArray(errors, fixture.forbidden_behavior, `skillEvals.${fixture.fixture_id}.forbidden_behavior`);
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(
  `Artifacts valid: ${registry.entities.length} entities, ${productCatalog.product_surfaces.length} product surfaces, ${sourceAtlas.source_roles.length} source roles, ${navigator.routes.length} navigator routes, ${skillEvals.fixtures.length} skill fixtures`
);
