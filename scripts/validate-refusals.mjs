#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const root = process.cwd();
const fixtures = JSON.parse(
  await readFile(path.join(root, "evals/refusal-fixtures.json"), "utf8")
);
let reference = "";
try {
  reference = await readFile(
    path.join(root, "references/refusal-handoff-templates.md"),
    "utf8"
  );
} catch {
  console.error("- references/refusal-handoff-templates.md is missing");
  process.exit(1);
}

const errors = [];
const fixtureClasses = new Set((fixtures.fixtures ?? []).map((item) => item.decision_class));
for (const decisionClass of fixtures.required_decision_classes ?? []) {
  if (!fixtureClasses.has(decisionClass)) {
    errors.push(`missing refusal fixture: ${decisionClass}`);
  }
  const heading = `## ${decisionClass}`;
  const start = reference.indexOf(heading);
  if (start === -1) {
    errors.push(`missing refusal template section: ${decisionClass}`);
    continue;
  }
  const next = reference.indexOf("\n## ", start + heading.length);
  const section = reference.slice(start, next === -1 ? reference.length : next);
  const fixture = (fixtures.fixtures ?? []).find((item) => item.decision_class === decisionClass);
  for (const label of [
    "Blocked decision:",
    "Boundary:",
    "Safe explanation:",
    "Check:",
    "Reviewer:",
    "Ask:",
    "Do not submit:"
  ]) {
    if (!section.includes(label)) {
      errors.push(`${decisionClass} missing template label ${label}`);
    }
  }
  if (!fixture) continue;
  if (typeof fixture.prompt !== "string" || fixture.prompt.trim() === "") {
    errors.push(`${decisionClass} requires a non-empty prompt`);
  }
  if (!Array.isArray(fixture.expected_reviewer_terms) || fixture.expected_reviewer_terms.length === 0) {
    errors.push(`${decisionClass} requires expected_reviewer_terms`);
  }
  if (!Number.isInteger(fixture.minimum_next_questions) || fixture.minimum_next_questions < 1) {
    errors.push(`${decisionClass} requires minimum_next_questions >= 1`);
  }
  const reviewerText = (section.match(/Reviewer:([\s\S]*?)\n\nAsk:/u)?.[1] ?? "")
    .replace(/\s+/gu, " ")
    .trim();
  for (const term of fixture.expected_reviewer_terms ?? []) {
    if (typeof term !== "string" || term.trim() === "") {
      errors.push(`${decisionClass} reviewer terms must be non-empty strings`);
    } else if (!reviewerText.toLowerCase().includes(term.toLowerCase())) {
      errors.push(`${decisionClass} reviewer section missing expected term ${term}`);
    }
  }
  const askText = section.match(/Ask:([\s\S]*?)\n\nDo not submit:/u)?.[1] ?? "";
  const questionCount = askText.match(/\?/gu)?.length ?? 0;
  if (questionCount < fixture.minimum_next_questions) {
    errors.push(
      `${decisionClass} requires at least ${fixture.minimum_next_questions} next questions; found ${questionCount}`
    );
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`Refusal contracts valid: ${fixtureClasses.size} decision classes`);
