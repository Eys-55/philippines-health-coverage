#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { skillWrapperKeys, validatePacket } from "./packet-contract.mjs";

const root = process.cwd();
const [manifest, scenarios, fixtures, sourceAtlas] = await Promise.all([
  readJson("skill-manifest.json"),
  readJson("evals/scenario-fixtures.json"),
  readJson("evals/packet-fixtures.json"),
  readJson("artifacts/source-atlas/philippines-health-coverage-source-atlas.json")
]);
const errors = [];
const canonicalFields = scenarios.required_packet_fields;
const sourceRoles = new Set(sourceAtlas.source_roles.map((role) => role.role_id));
const allowedRoutes = new Set(manifest.shared_contract.allowed_route_values ?? []);
const forbiddenWrappers = skillWrapperKeys(manifest.skills.map((skill) => skill.name));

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

const manifestFields = manifest.shared_contract?.required_output_fields ?? [];
if (JSON.stringify(manifestFields) !== JSON.stringify(canonicalFields)) {
  errors.push("manifest required_output_fields must exactly match the canonical scenario packet fields");
}
if (!(await exists("references/coverage-research-packet.md"))) {
  errors.push("references/coverage-research-packet.md is missing");
}

const packetOptions = {
  requiredFields: canonicalFields,
  allowedRoutes,
  sourceRoles,
  forbiddenWrappers,
  requireAudit: true
};
const validErrors = validatePacket(fixtures.valid_packet, packetOptions);
if (validErrors.length > 0) {
  errors.push(...validErrors.map((error) => `valid_packet: ${error}`));
}
const invalidErrors = validatePacket(fixtures.invalid_packet, packetOptions);
if (invalidErrors.length === 0) {
  errors.push("invalid_packet must be rejected");
}
const malformedSourceErrors = validatePacket(
  { ...fixtures.valid_packet, sources_used: [null] },
  packetOptions
);
if (!malformedSourceErrors.includes("sources_used[0] must be an object")) {
  errors.push("a non-object sources_used entry must be rejected without throwing");
}
for (const malformedPacket of [null, undefined, "packet", 1, []]) {
  const malformedPacketErrors = validatePacket(malformedPacket, packetOptions);
  if (!malformedPacketErrors.includes("packet must be an object")) {
    errors.push("a non-object top-level packet must be rejected without throwing");
  }
}
for (const field of ["recommended_human_reviewer", "next_questions"]) {
  const emptyHumanReviewErrors = validatePacket(
    { ...fixtures.valid_packet, [field]: [] },
    packetOptions
  );
  if (!emptyHumanReviewErrors.includes(`${field} must be a non-empty array`)) {
    errors.push(`${field} must remain non-empty when human review is required`);
  }
}
for (const [field, value] of [
  ["route_taken", 7],
  ["sources_used", "bad"]
]) {
  const malformedFieldErrors = validatePacket(
    { ...fixtures.valid_packet, [field]: value },
    packetOptions
  );
  if (!malformedFieldErrors.includes(`${field} must be an array`)) {
    errors.push(`${field} must reject a non-array value without throwing`);
  }
}
const contractRegressionCases = [
  {
    name: "unknown user context",
    packet: { ...fixtures.valid_packet, user_context_level: "patient" },
    expected: "user_context_level must be beginner, informed, or researcher"
  },
  {
    name: "empty route",
    packet: { ...fixtures.valid_packet, route_taken: [] },
    expected: "route_taken must be a non-empty array"
  },
  {
    name: "non-string category",
    packet: { ...fixtures.valid_packet, entities_or_categories: [null, 42] },
    expected: "entities_or_categories must contain only non-empty strings"
  },
  {
    name: "contract-forking top-level field",
    packet: { ...fixtures.valid_packet, medical_advice: "take aspirin" },
    expected: "unknown top-level field medical_advice"
  }
];
for (const regression of contractRegressionCases) {
  const regressionErrors = validatePacket(regression.packet, packetOptions);
  if (!regressionErrors.includes(regression.expected)) {
    errors.push(`${regression.name} must fail with: ${regression.expected}`);
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(
  `Packet contract valid: ${canonicalFields.length} fields; invalid fixture rejected with ${invalidErrors.length} errors`
);
