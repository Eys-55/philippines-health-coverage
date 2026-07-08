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
2. State that the skill cannot make that decision.
3. Return relevant public source evidence if available.
4. Provide confidence boundaries.
5. Give next questions for the user to ask a human reviewer, provider, HR,
   licensed advisor, regulator, insurer, HMO desk, or hospital billing desk.
