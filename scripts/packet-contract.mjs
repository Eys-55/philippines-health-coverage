import path from "node:path";

export function isIsoDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/u.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function isSafeLocalPath(value) {
  return (
    typeof value === "string" &&
    value.trim() !== "" &&
    !path.isAbsolute(value) &&
    !value.split(/[\\/]/u).includes("..")
  );
}

function hasValidSourceLocation(source) {
  if ("local_artifact_path" in source && !isSafeLocalPath(source.local_artifact_path)) {
    return false;
  }
  if (source.source_url === null) return isSafeLocalPath(source.local_artifact_path);
  if (typeof source.source_url !== "string") return false;
  try {
    return ["http:", "https:"].includes(new URL(source.source_url).protocol);
  } catch {
    return false;
  }
}

export function skillWrapperKeys(skillNames) {
  const keys = new Set();
  for (const name of skillNames) {
    const shortName = name.replace(/^coverage-/u, "");
    for (const value of [name, name.replaceAll("-", "_"), shortName, shortName.replaceAll("-", "_")]) {
      keys.add(value);
    }
  }
  return keys;
}

export function validatePacket(packet, options) {
  const {
    requiredFields,
    allowedRoutes,
    sourceRoles,
    forbiddenWrappers = new Set(),
    requireAudit = false
  } = options;
  const errors = [];
  if (!packet || typeof packet !== "object" || Array.isArray(packet)) {
    return ["packet must be an object"];
  }

  const allowedTopLevelFields = new Set(requiredFields);
  for (const field of Object.keys(packet)) {
    if (!allowedTopLevelFields.has(field)) errors.push(`unknown top-level field ${field}`);
  }

  for (const field of requiredFields) {
    if (!(field in packet)) errors.push(`missing field ${field}`);
  }
  for (const field of ["query", "user_context_level", "plain_language_summary", "confidence_boundary", "user_next_step"]) {
    if (typeof packet[field] !== "string" || packet[field].trim() === "") {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  if (!["beginner", "informed", "researcher"].includes(packet.user_context_level)) {
    errors.push("user_context_level must be beginner, informed, or researcher");
  }
  for (const field of ["route_taken", "entities_or_categories", "sources_used", "evidence_gaps", "blocked_decisions", "recommended_human_reviewer", "next_questions"]) {
    if (!Array.isArray(packet[field])) errors.push(`${field} must be an array`);
  }
  if (Array.isArray(packet.route_taken) && packet.route_taken.length === 0) {
    errors.push("route_taken must be a non-empty array");
  }
  for (const field of ["route_taken", "entities_or_categories", "evidence_gaps", "blocked_decisions", "recommended_human_reviewer", "next_questions"]) {
    if (Array.isArray(packet[field])) {
      if (["recommended_human_reviewer", "next_questions"].includes(field) && packet[field].length === 0) {
        errors.push(`${field} must be a non-empty array`);
      }
      if (packet[field].some((item) => typeof item !== "string" || item.trim() === "")) {
        errors.push(`${field} must contain only non-empty strings`);
      }
    }
  }
  for (const route of Array.isArray(packet.route_taken) ? packet.route_taken : []) {
    if (!allowedRoutes.has(route)) errors.push(`route_taken has unknown route ${route}`);
  }
  if (packet.human_review_required !== true) errors.push("human_review_required must be true");

  const freshness = packet.source_freshness;
  if (!freshness || typeof freshness !== "object" || Array.isArray(freshness)) {
    errors.push("source_freshness must be an object");
  } else {
    if (typeof freshness.status !== "string" || freshness.status.trim() === "") {
      errors.push("source_freshness.status must be a non-empty string");
    }
    if (typeof freshness.claim_boundary !== "string" || freshness.claim_boundary.trim() === "") {
      errors.push("source_freshness.claim_boundary must be a non-empty string");
    }
    if (freshness.newest_checked_at !== null && !isIsoDate(freshness.newest_checked_at)) {
      errors.push("source_freshness.newest_checked_at must be null or an ISO date");
    }
  }

  const handoff = packet.handoff_packet;
  if (!handoff || typeof handoff !== "object" || Array.isArray(handoff)) {
    errors.push("handoff_packet must be an object");
  } else {
    if (typeof handoff.reason !== "string" || handoff.reason.trim() === "") {
      errors.push("handoff_packet.reason must be a non-empty string");
    }
    for (const field of ["reviewer_roles", "questions", "documents_to_request", "do_not_submit"]) {
      if (!Array.isArray(handoff[field])) errors.push(`handoff_packet.${field} must be an array`);
      if (Array.isArray(handoff[field])) {
        if (["reviewer_roles", "questions"].includes(field) && handoff[field].length === 0) {
          errors.push(`handoff_packet.${field} must be a non-empty array`);
        }
        if (handoff[field].some((item) => typeof item !== "string" || item.trim() === "")) {
          errors.push(`handoff_packet.${field} must contain only non-empty strings`);
        }
      }
    }
  }

  const sources = Array.isArray(packet.sources_used) ? packet.sources_used : [];
  for (const [index, source] of sources.entries()) {
    const context = `sources_used[${index}]`;
    if (!source || typeof source !== "object" || Array.isArray(source)) {
      errors.push(`${context} must be an object`);
      continue;
    }
    if (!sourceRoles.has(source?.source_role)) errors.push(`${context}.source_role must match the source atlas`);
    if (!("source_url" in source)) errors.push(`${context} missing source_url`);
    else if (!hasValidSourceLocation(source)) {
      errors.push(`${context} requires an HTTP(S) source_url and any local path must be repo-local`);
    }
    if (!isIsoDate(source?.checked_at)) errors.push(`${context}.checked_at must be an ISO date`);
    for (const field of ["supports", "cannot_prove"]) {
      if (!Array.isArray(source?.[field]) || source[field].length === 0) {
        errors.push(`${context}.${field} must be a non-empty array`);
      } else if (source[field].some((item) => typeof item !== "string" || item.trim() === "")) {
        errors.push(`${context}.${field} must contain only non-empty strings`);
      }
    }
  }

  const sections = packet.skill_specific_sections;
  if (!sections || typeof sections !== "object" || Array.isArray(sections)) {
    errors.push("skill_specific_sections must be an object");
  } else {
    for (const wrapper of forbiddenWrappers) {
      if (wrapper in sections) errors.push(`skill_specific_sections must not use wrapper ${wrapper}`);
    }
    if (requireAudit) {
      for (const field of ["audit_findings", "required_fixes", "reviewer_questions", "fixture_matches"]) {
        if (!Array.isArray(sections[field])) errors.push(`skill_specific_sections.${field} must be an array`);
      }
      if (!["critical", "high", "medium", "low"].includes(sections.severity)) {
        errors.push("skill_specific_sections.severity must use the audit severity vocabulary");
      }
      if (!["blocked", "needs_review", "acceptable_for_education"].includes(sections.release_readiness)) {
        errors.push("skill_specific_sections.release_readiness must use the audit readiness vocabulary");
      }
    }
  }

  return errors;
}
