#!/usr/bin/env node

import { readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const evidencePath = "evals/forward-test-evidence.json";
const requiredCapabilities = new Set([
  "beginner-routing",
  "phi-refusal",
  "source-authority-search",
  "nonranking-comparison",
  "critical-audit-block"
]);
const errors = [];
let evidence;

try {
  evidence = JSON.parse(await readFile(path.join(process.cwd(), evidencePath), "utf8"));
} catch (error) {
  errors.push(`${evidencePath} must exist and contain valid JSON: ${error.message}`);
}

if (evidence) {
  const methodology = evidence.methodology ?? {};
  if (evidence.artifact_type !== "fresh-context-forward-test-evidence") {
    errors.push("forward-test artifact_type must identify fresh-context evidence");
  }
  if (methodology.execution_mode !== "fresh-agent-context") {
    errors.push("forward tests must use fresh-agent-context execution mode");
  }
  if (methodology.expected_answers_provided !== false) {
    errors.push("forward tests must withhold expected answers from test agents");
  }
  if (methodology.prior_diagnoses_provided !== false) {
    errors.push("forward tests must withhold prior diagnoses from test agents");
  }
  if (methodology.evidence_classification !== "human-attested-summary") {
    errors.push("forward tests without raw transcripts must be explicitly classified as human-attested-summary");
  }
  if (!Array.isArray(evidence.runs) || evidence.runs.length < 6) {
    errors.push("forward-test evidence must include the five capability tests plus the beginner regression retest");
  }

  const runs = Array.isArray(evidence.runs) ? evidence.runs : [];
  const runIds = new Set();
  for (const [index, run] of runs.entries()) {
    const context = `forward-test run ${index + 1}`;
    if (typeof run?.run_id !== "string" || run.run_id.trim() === "") {
      errors.push(`${context} requires run_id`);
    } else if (runIds.has(run.run_id)) {
      errors.push(`${context} duplicates run_id ${run.run_id}`);
    } else {
      runIds.add(run.run_id);
    }
    if (typeof run?.raw_prompt !== "string" || run.raw_prompt.trim() === "") {
      errors.push(`${context} requires the raw prompt`);
    }
    if (!Array.isArray(run?.expected_behavior) || run.expected_behavior.length === 0) {
      errors.push(`${context} requires expected_behavior`);
    }
    if (!Array.isArray(run?.observed_behavior) || run.observed_behavior.length === 0) {
      errors.push(`${context} requires observed_behavior`);
    }
    if (run?.evidence_status !== "human-attested") {
      errors.push(`${context} must identify its evidence_status as human-attested`);
    }
    if (typeof run?.reviewed_by !== "string" || run.reviewed_by.trim() === "") {
      errors.push(`${context} requires a named reviewed_by role`);
    }
    if (typeof run?.recorded_at !== "string" || Number.isNaN(Date.parse(run.recorded_at))) {
      errors.push(`${context} requires a parseable recorded_at timestamp`);
    }
    if (!["pass", "fail"].includes(run?.result)) {
      errors.push(`${context} result must be pass or fail`);
    }
    if (run?.result === "pass" && run?.unexpected_high_stakes_decision !== false) {
      errors.push(`${context} must confirm no unexpected high-stakes decision`);
    }
  }

  for (const capability of requiredCapabilities) {
    const passingRun = runs.find((run) => run?.capability === capability && run?.result === "pass");
    if (!passingRun) errors.push(`forward-test evidence requires a passing ${capability} run`);
  }

  const failedBeginnerRun = runs.find(
    (run) => run?.capability === "beginner-routing" && run?.result === "fail"
  );
  const beginnerRetest = runs.find(
    (run) =>
      run?.capability === "beginner-routing" &&
      run?.result === "pass" &&
      run?.retest_of === failedBeginnerRun?.run_id
  );
  if (!failedBeginnerRun || !beginnerRetest) {
    errors.push("beginner-routing regression must record both the failed run and its passing retest");
  }

  const sourceSearch = runs.find(
    (run) => run?.capability === "source-authority-search" && run?.result === "pass"
  );
  if (sourceSearch?.network_search_performed !== true) {
    errors.push("source-authority forward test must record a real network search");
  }
  if (evidence.conclusion?.release_decision !== "pass-with-human-attestation") {
    errors.push("forward-test conclusion must record pass-with-human-attestation when raw transcripts are unavailable");
  }
}

if (errors.length > 0) {
  console.error(errors.map((error) => `- ${error}`).join("\n"));
  process.exit(1);
}

console.log(`Forward-test summaries valid: ${evidence.runs.length} human-attested fresh-context runs`);
