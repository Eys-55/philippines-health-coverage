#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const manifest = JSON.parse(await readFile(path.join(root, "skill-manifest.json"), "utf8"));
const requiredOutputFields = manifest.shared_contract.required_output_fields;
const requiredInputSections = manifest.shared_contract.required_input_sections;
const errors = [];
const requestedSkillIndex = process.argv.indexOf("--skill");
const requestedSkill =
  requestedSkillIndex === -1 ? null : process.argv[requestedSkillIndex + 1];

async function readText(relativePath) {
  return readFile(path.join(root, relativePath), "utf8");
}

function parseFrontmatter(text) {
  const match = text.match(/^---\n([\s\S]*?)\n---\n/u);
  if (!match) return {};
  return Object.fromEntries(
    match[1].split("\n").map((line) => {
      const index = line.indexOf(":");
      if (index === -1) return [line.trim(), ""];
      return [line.slice(0, index).trim(), line.slice(index + 1).trim().replace(/^"|"$/gu, "")];
    })
  );
}

const skillsToValidate = requestedSkill
  ? manifest.skills.filter((skill) => skill.name === requestedSkill)
  : manifest.skills;

if (requestedSkill && skillsToValidate.length !== 1) {
  errors.push(`unknown manifest skill: ${requestedSkill}`);
}

for (const skill of skillsToValidate) {
  const skillText = await readText(skill.path);
  const frontmatter = parseFrontmatter(skillText);
  if (frontmatter.name !== skill.name) {
    errors.push(`${skill.path} frontmatter name must be ${skill.name}`);
  }
  if (!frontmatter.description || frontmatter.description.length < 40) {
    errors.push(`${skill.path} must include a descriptive frontmatter description`);
  }
  if (!frontmatter.description?.startsWith("Use when")) {
    errors.push(`${skill.path} description must start with "Use when"`);
  }
  if (skillText.includes("TODO")) {
    errors.push(`${skill.path} must not contain TODO placeholders`);
  }

  const lowerText = skillText.toLowerCase();
  for (const section of requiredInputSections) {
    if (!lowerText.includes(section)) {
      errors.push(`${skill.path} missing input contract section: ${section}`);
    }
  }
  for (const outputField of requiredOutputFields) {
    if (!skillText.includes(outputField)) {
      errors.push(`${skill.path} missing shared output field: ${outputField}`);
    }
  }
  for (const section of [
    "## Read First",
    "## Decision Contract",
    "## Process",
    "## Output Contract",
    "## ECC Concepts"
  ]) {
    if (!skillText.includes(section)) {
      errors.push(`${skill.path} missing required v2 section: ${section}`);
    }
  }
  for (const reference of [
    "references/workflow-contracts.md",
    "references/coverage-research-packet.md",
    "references/safety-boundaries.md"
  ]) {
    if (!skillText.includes(reference)) {
      errors.push(`${skill.path} must read v2 reference ${reference}`);
    }
  }
  for (const decisionTerm of [
    "use loaded artifacts",
    "clarifying question",
    "search public sources",
    "hand off"
  ]) {
    if (!lowerText.includes(decisionTerm)) {
      errors.push(`${skill.path} decision contract missing: ${decisionTerm}`);
    }
  }
  for (const field of [
    "ecc_role",
    "search_responsibility",
    "escalation_boundary",
    "eval_gate",
    "human_boundary"
  ]) {
    if (typeof skill[field] !== "string" || skill[field].trim() === "") {
      errors.push(`manifest entry ${skill.name} missing non-empty ${field}`);
    }
  }
  for (const artifactPath of skill.artifact_dependencies) {
    if (!skillText.includes(artifactPath)) {
      errors.push(`${skill.path} must reference artifact dependency ${artifactPath}`);
    }
  }
  for (const boundary of [
    "PHI",
    "patient documents",
    "medical advice",
    "eligibility decisions",
    "coverage determinations",
    "claims decisions",
    "rankings",
    "purchase recommendations"
  ]) {
    if (!skillText.includes(boundary)) {
      errors.push(`${skill.path} must name blocked boundary: ${boundary}`);
    }
  }

  const interfaceText = await readText(skill.interface);
  if (!interfaceText.includes(`$${skill.name}`)) {
    errors.push(`${skill.interface} default prompt must mention $${skill.name}`);
  }
  if (!interfaceText.includes("display_name:") || !interfaceText.includes("short_description:")) {
    errors.push(`${skill.interface} must include display_name and short_description`);
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`Skill contracts valid: ${skillsToValidate.length} skill(s)`);
