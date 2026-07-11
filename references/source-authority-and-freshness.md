# Source Authority And Freshness

Read this reference before using a public source to support a claim or deciding
whether current search is necessary.

Authority and freshness are separate. A current provider page may lack the
authority to prove authorization. An authoritative older source may still be
too stale for a current-status claim.

## Decision Process

1. Name the exact claim.
2. Classify the source role.
3. Check whether that role can support the claim.
4. Check the source date and the claim's freshness sensitivity.
5. Record contradictions, unavailable sources, and missing proof.
6. Search current public sources when authority or freshness is inadequate.
7. Route personal or adjudicative conclusions to the responsible reviewer.

## regulator-public-authority

Use for current statements and listings explicitly made by the responsible
authority. Do not extend the source into personal coverage, claims, network,
quality, suitability, ranking, or purchase conclusions.

## public-payer-official

Use for general PhilHealth programs, benefit categories, and official service
channels. Personal eligibility, benefits, and claims require PhilHealth's
current member channel.

## hmo-insurer-provider-published

Use for first-party organization and product descriptions. Pair authorization
claims with a regulator source and personal benefit or network questions with
the responsible member-support channel.

## employer-hr-material

Use for employer-specific benefit communication, enrollment process, and
internal contacts for the stated benefit year. Pair product terms with the HMO
or insurer and personal status with the responsible administrator.

## hospital-billing-source

Use for the hospital's public billing and coordination process. Do not treat it
as a payer coverage decision, final bill, claim result, or medical judgment.

## broker-marketplace

Use as a commercial lead or summary. Trace authorization, terms, exclusions,
availability, and material comparisons to current primary sources.

## secondary-explainer

Use for plain-language background, workflow patterns, and source discovery.
Verify material healthcare claims against primary authority or first-party
sources.

## Freshness States

- `current-for-claim`: the source date and authority fit the exact claim.
- `needs-current-verification`: the source may be useful but cannot support a
  current external claim without refresh.
- `stale`: a newer source exists or the claim falls outside the source's date.
- `date-unknown`: no reliable publication or checked date is available.
- `unavailable`: the expected source cannot be inspected.
- `contradictory`: relevant sources disagree and the conflict is unresolved.

## ECC Concepts

- **Input contract:** source role, claim, and date constrain synthesis.
- **Workflow contract:** every skill uses one authority and freshness vocabulary.
- **Output artifact:** packets expose source support and cannot-prove limits.
- **Human boundary:** personal and adjudicative conclusions require responsible reviewers.
- **Eval gate:** structured fixtures reject stale, insufficient, or misclassified proof.
