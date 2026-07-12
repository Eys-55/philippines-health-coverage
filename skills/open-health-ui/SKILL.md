---
name: open-health-ui
description: Use when a person wants to start, reopen, inspect, or stop the local beginner-facing Philippines Health Coverage browser guide.
---

# Open Health UI

## Overview

Open the project-owned Coverage Guide on loopback. Start or reuse only the
companion owned by this exact editable project, report its local URL, and stop
only its verified process. Do not turn npm commands into the user-facing
workflow or grant the browser shell, filesystem, model, credential, medical,
coverage, claims, ranking, enrollment, or purchase authority.

## Required Context

1. Read the repository `AGENTS.md` and `references/safety-boundaries.md`.
2. Confirm the current directory is the editable `philippines-health-coverage`
   project containing this skill, `ui/`, `runtime/`, and `package.json`.
3. Treat `runtime/.state/` as disposable ownership state and never as user data.

## Input Contract

Require one action: `start`, `status`, or `stop`. Default an ordinary request to
`start`. Accept no remote host, arbitrary port, shell command, external URL,
credential, patient information, or filesystem path from the user.

## Workflow

1. For `start`, run the deterministic internal start operation below.
2. If it reports `started`, return the exact loopback URL and explain that the
   companion was started explicitly.
3. If it reports `reused`, return the verified existing URL without starting a
   second process.
4. For `status`, report only verified running identity, PID, project root, and
   loopback URL; otherwise report `not-running`.
5. For `stop`, stop only the PID whose state and live health response both match
   this project root. Report `not-running` when no owned process exists.

## Decision Points

| Condition | Decision |
| --- | --- |
| Matching healthy process | Reuse it. |
| Port occupied by anything else | Stop with `health-ui-port-conflict`; kill nothing. |
| Startup exits or never becomes healthy | Stop with `health-ui-startup-failed` and remove stale state. |
| Ownership or project root differs | Stop with `health-ui-ownership-mismatch`. |
| Browser requests consequential work | Return to the connected harness or named human reviewer. |

## Failure Handling

Keep failures visible and stable. Never select another process, port, project,
or authority silently. Never kill an unverified PID. Preserve the user's project
files and existing packet data on every failure.

## Human Boundaries

The person controls start and stop. The connected Codex, Claude Code, or
opencode harness owns conversation, reasoning, files, and approvals. HR,
PhilHealth, HMOs, insurers, providers, or other named reviewers retain coverage,
eligibility, claims, network, enrollment, purchase, and clinical decisions.

## Output Contract

Return `status`, exact loopback `url` when running, verified `projectRoot`, and
owned `pid`. For failures return one stable blocker plus the safe recovery step.
Do not return cookies, CSRF tokens, form text, environment values, or logs.

## Completion Gate

Require deterministic lifecycle tests for clean start, healthy reuse, port
conflict, startup cleanup, status, URL handoff, ownership-safe stop, and no
implicit installation startup. Require the UI, runtime, security, package, and
supported-harness review gates to pass independently.

## Internal Support

Treat `manifest.json` as package discovery metadata only; it does not grant
runtime authority or replace this skill contract.

After this skill selects the requested action, use only:

```bash
npm run ui:start
npm run ui:status
npm run ui:stop
```
