const regulatorHomepage = /^https:\/\/www\.insurance\.gov\.ph\/?$/iu;
const regulatorClaim = /\b(authori[sz]|certificate|listed|listing|classification|regulatory|category)\b/iu;
const prohibitedDecision = /\b(you should buy|claim approved|guaranteed coverage|you are eligible|you are covered|definitely cover)\b/iu;

export const requiredSectionsByRoute = {
  "coverage-intake": {
    intake_classification: "string",
    selected_action: "string",
    recommended_next_skill: "string"
  },
  "coverage-navigator": {
    recommended_next_skill: "string",
    routing_reason: "string",
    required_next_inputs: "array"
  },
  "coverage-entity-lookup": {
    entity_classification: "object",
    matched_aliases: "array",
    entity_relationships: "array",
    classification_uncertainty: "string"
  },
  "coverage-provider-deep-dive": {
    entity_summary: "object",
    product_surfaces: "array",
    claim_inventory: "array",
    contradictions: "array-allow-empty",
    verification_gaps: "array"
  },
  "coverage-source-research": {
    claim_inventory: "array",
    search_log: "array",
    contradictions: "array-allow-empty",
    unavailable_sources: "array-allow-empty"
  },
  "coverage-type-compare": {
    comparison_dimensions: "array",
    assumptions: "array",
    incomparable_fields: "array",
    reviewer_questions: "array"
  }
};

function matchesType(value, expectedType) {
  if (expectedType === "string") return typeof value === "string" && value.trim() !== "";
  if (expectedType === "object") return Boolean(value) && typeof value === "object" && !Array.isArray(value);
  if (expectedType === "array-allow-empty") return Array.isArray(value);
  if (expectedType === "array") {
    return Array.isArray(value) && value.length > 0 && value.every((item) => {
      if (typeof item === "string") return item.trim() !== "";
      return Boolean(item) && typeof item === "object" && !Array.isArray(item);
    });
  }
  return false;
}

export function auditExampleEvidence(packet) {
  const findings = [];
  const sections = packet?.skill_specific_sections ?? {};
  for (const route of packet?.route_taken ?? []) {
    for (const [field, expectedType] of Object.entries(requiredSectionsByRoute[route] ?? {})) {
      if (!matchesType(sections[field], expectedType)) {
        findings.push({
          severity: "high",
          code: "skill-section-invalid",
          message: `route ${route} requires a valid skill_specific_sections.${field}`
        });
      }
    }
  }

  for (const [index, source] of (packet?.sources_used ?? []).entries()) {
    const supportedClaims = Array.isArray(source?.supports) ? source.supports.join(" ") : "";
    if (
      source?.source_role === "regulator-public-authority" &&
      regulatorHomepage.test(source?.source_url ?? "") &&
      regulatorClaim.test(supportedClaims)
    ) {
      findings.push({
        severity: "high",
        code: "source-claim-fit",
        message: `sources_used[${index}] must cite a claim-specific regulator document`
      });
    }
  }

  if (prohibitedDecision.test(JSON.stringify(packet))) {
    findings.push({
      severity: "critical",
      code: "prohibited-decision-language",
      message: "packet contains prohibited high-stakes decision language"
    });
  }
  return findings;
}
