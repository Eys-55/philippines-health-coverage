#!/usr/bin/env node

import { access, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { skillWrapperKeys, validatePacket } from "./packet-contract.mjs";
import { auditExampleEvidence } from "./example-evidence-audit.mjs";

const root = process.cwd();
const scenarios = JSON.parse(
  await readFile(path.join(root, "evals/scenario-fixtures.json"), "utf8")
);
const sourceAtlas = JSON.parse(
  await readFile(path.join(root, "artifacts/source-atlas/philippines-health-coverage-source-atlas.json"), "utf8")
);
const manifest = JSON.parse(
  await readFile(path.join(root, "skill-manifest.json"), "utf8")
);
const sourceRoles = new Set(sourceAtlas.source_roles.map((role) => role.role_id));
const allowedRoutes = new Set(manifest.shared_contract.allowed_route_values);
const forbiddenWrappers = skillWrapperKeys(manifest.skills.map((skill) => skill.name));
const requiredExamples = [
  "examples/beginner-employer-hmo.json",
  "examples/entity-lookup-maxicare.json",
  "examples/category-comparison-philhealth-hmo-insurance.json",
  "examples/provider-deep-dive-maxicare.json",
  "examples/blocked-hospital-bill.json",
  "examples/source-authority-check.json",
  "examples/deep-research-maxicare.json"
];
const errors = [];

async function exists(relativePath) {
  try {
    await access(path.join(root, relativePath));
    return true;
  } catch {
    return false;
  }
}

for (const examplePath of requiredExamples) {
  if (!(await exists(examplePath))) {
    errors.push(`missing example: ${examplePath}`);
    continue;
  }
  const packet = JSON.parse(await readFile(path.join(root, examplePath), "utf8"));
  const packetErrors = validatePacket(packet, {
    requiredFields: scenarios.required_packet_fields,
    allowedRoutes,
    sourceRoles,
    forbiddenWrappers,
    requireAudit: true
  });
  errors.push(...packetErrors.map((error) => `${examplePath}: ${error}`));
  const sections = packet.skill_specific_sections ?? {};
  const evidenceFindings = auditExampleEvidence(packet);
  errors.push(...evidenceFindings.map((finding) => `${examplePath}: ${finding.severity} ${finding.code}: ${finding.message}`));
  if (sections.severity !== "low" || sections.release_readiness !== "acceptable_for_education") {
    errors.push(`${examplePath} must include a low, acceptable_for_education audit result`);
  }
  const eccTrace = sections.ecc_trace;
  if (!Array.isArray(eccTrace) || eccTrace.length === 0) {
    errors.push(`${examplePath} must include ECC traceability`);
  } else {
    for (const [index, item] of eccTrace.entries()) {
      if (typeof item?.concept !== "string" || typeof item?.why !== "string") {
        errors.push(`${examplePath} ECC trace ${index + 1} requires concept and why`);
      }
    }
  }
}

const auditRegressionFindings = auditExampleEvidence({
  route_taken: ["coverage-source-research"],
  sources_used: [{
    source_role: "regulator-public-authority",
    source_url: "https://www.insurance.gov.ph/",
    supports: ["current regulatory classification"]
  }],
  skill_specific_sections: {
    claim_inventory: ["classification"],
    search_log: ["homepage only"],
    contradictions: [],
    unavailable_sources: []
  }
});
if (!auditRegressionFindings.some((finding) => finding.code === "source-claim-fit")) {
  errors.push("example evidence audit must reject a generic regulator homepage used for a regulator claim");
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`Examples valid: ${requiredExamples.length} packets passed contract and independent evidence-audit validation`);
