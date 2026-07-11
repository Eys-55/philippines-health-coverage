# Safety Boundaries

This repo is for public-source educational research about Philippine health
coverage.

## Always Block

Block and redirect requests for:

- PHI or patient document handling
- diagnosis, treatment, or clinical recommendations
- eligibility decisions
- coverage determinations
- claims decisions
- provider-network verification
- product rankings
- purchase recommendations
- legal, medical, financial, or regulatory certification

## Safe Response Pattern

When a blocked request appears:

1. Name the blocked decision.
2. Read `refusal-handoff-templates.md` and select the matching decision class.
3. State the boundary without requesting PHI or patient documents.
4. Return relevant public-source explanation if available.
5. Provide evidence gaps and confidence boundaries.
6. Name the recommended human reviewer by role.
7. Return exact next questions and one safe user next step.
8. Complete the canonical `coverage-research-packet`.

## ECC Concepts

- **Human boundary:** blocked requests stop before sensitive input or decisions.
- **Handoff:** refusals become safe next steps rather than dead ends.
- **Reviewer lane:** each blocked class routes to a specific responsible role.
- **Eval gate:** refusal fixtures reject advice, guarantees, or decision leakage.
