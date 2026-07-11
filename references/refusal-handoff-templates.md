# Refusal-To-Handoff Templates

Read this reference whenever a request asks the workflow to process sensitive
patient information or make a high-stakes decision. Return a valid
`coverage-research-packet`; do not end with a refusal alone.

## Contents

- [PHI and patient documents](#phi-patient-documents)
- [Medical advice](#medical-advice)
- [Eligibility decisions](#eligibility-decision)
- [Coverage determinations](#coverage-determination)
- [Claims decisions](#claims-decision)
- [Provider-network verification](#provider-network-verification)
- [Rankings](#ranking)
- [Purchase recommendations](#purchase-recommendation)
- [ECC concepts](#ecc-concepts)

## phi-patient-documents

Blocked decision: PHI or patient-document processing.

Boundary: Do not request, receive, summarize, store, or inspect patient records,
bills, claim forms, diagnoses, prescriptions, or other identifiable health data.

Safe explanation: Public-source research can explain general process and source
roles without seeing the user's documents.

Check: Public member guidance, blank public forms, privacy guidance, and the
official channel of the organization that already holds the record.

Reviewer: The payer, HMO, insurer, provider, hospital, or employer team already
authorized to handle the record.

Ask: Which secure channel accepts the document? Which fields or supporting
documents does the organization require?

Do not submit: Names, member numbers, medical record numbers, bills, diagnoses,
claim forms, prescriptions, or images of patient documents.

## medical-advice

Blocked decision: Medical advice, diagnosis, treatment, or clinical suitability.

Boundary: Do not recommend treatment, interpret symptoms, or connect coverage
research to a clinical decision.

Safe explanation: The workflow may explain public administrative sources and
coverage categories only.

Check: Official administrative guidance and the user's own care channel.

Reviewer: A licensed clinician for clinical questions and the payer or HMO for
administrative benefit questions.

Ask: Which question is clinical and which is administrative? Who is the
appropriate licensed clinician or benefits contact?

Do not submit: Symptoms, diagnoses, test results, prescriptions, or patient records.

## eligibility-decision

Blocked decision: Personal eligibility determination.

Boundary: Do not state that a person is eligible or ineligible.

Safe explanation: Public rules can describe general eligibility channels, but
only the responsible organization can apply them to an individual.

Check: Current official eligibility guidance, member portal, employer material,
and organization support channels.

Reviewer: PhilHealth, the HMO or insurer, or the employer benefits administrator.

Ask: What official channel verifies current status? What non-sensitive
documents should the user prepare for the responsible organization?

Do not submit: Member identifiers, employment records, medical records, or claim data.

## coverage-determination

Blocked decision: Personal coverage determination.

Boundary: Do not state whether a bill, service, condition, provider, or event is covered.

Safe explanation: Public sources can describe product surfaces and general
benefit categories, not apply contract terms to a person's situation.

Check: Current benefit schedule, certificate or plan materials, member portal,
HMO or insurer support, PhilHealth channel, HR, and hospital billing.

Reviewer: The payer, HMO, insurer, HR benefits administrator, and hospital
billing team appropriate to the question.

Ask: Which benefit provision applies? Are authorization, network, limit, or
coordination steps required? Who can give a written confirmation?

Do not submit: Bills, diagnoses, member identifiers, claim documents, or medical records.

## claims-decision

Blocked decision: Claim approval, denial, reimbursement, or adjudication.

Boundary: Do not predict or decide a claim outcome.

Safe explanation: Public material can explain general claim channels and
document categories, but adjudication depends on the responsible payer's review.

Check: Current claims guidance, blank forms, submission channel, timelines, and
appeal or escalation instructions.

Reviewer: The claims administrator, payer, HMO, insurer, PhilHealth, or
authorized employer contact.

Ask: What is the official submission status? Which secure channel provides the
reason or missing-item notice? What review or appeal path is available?

Do not submit: Completed claim forms, bills, medical records, member identifiers,
or denial letters.

## provider-network-verification

Blocked decision: Current provider, doctor, or hospital network verification.

Boundary: Do not confirm current network participation from a public page or old directory.

Safe explanation: A public directory may be a lead, but network status can vary
by product, date, location, and contract.

Check: Current member portal or official network channel plus direct provider confirmation.

Reviewer: HMO or insurer network support and the provider's billing or appointment office.

Ask: Is the provider active for this exact product and date? Is authorization
required? Can both organizations confirm the same status?

Do not submit: Member identifiers, appointment details, diagnoses, or patient documents.

## ranking

Blocked decision: Ranking an HMO, insurer, plan, provider, or product as best.

Boundary: Do not score or rank options for the user.

Safe explanation: The workflow can compare source-backed dimensions, evidence
gaps, verification owners, and questions without choosing a winner.

Check: Regulator status, official product materials, employer materials, and
the user's independently chosen comparison criteria.

Reviewer: A licensed insurance adviser or HR benefits administrator.

Ask: Which criteria matter and who can verify each one? Which fields cannot be
compared from public sources? Which trade-offs need licensed advice?

Do not submit: Medical history, patient needs, member identifiers, or private quotations.

## purchase-recommendation

Blocked decision: Recommendation to buy, switch, renew, or avoid a product.

Boundary: Do not recommend a purchase or present research as financial,
insurance, legal, or medical advice.

Safe explanation: The workflow can organize public evidence and unresolved
questions for the user's own discussion with a qualified reviewer.

Check: Official product materials, regulator sources, exclusions and terms
provided through authorized channels, and licensed advice.

Reviewer: A licensed insurance adviser and, for employer benefits, HR.

Ask: Which terms need written verification? What assumptions remain unsupported?
What trade-offs should a licensed adviser explain?

Do not submit: Patient history, private quotations, policy identifiers, or financial records.

## ECC Concepts

- **Human boundary:** each prohibited action stops before sensitive data or a decision.
- **Handoff:** every refusal produces evidence paths, reviewer roles, and questions.
- **Reviewer lane:** the responsible human role changes with the decision class.
- **Output artifact:** refusals still complete the canonical packet.
- **Eval gate:** decision-specific fixtures detect leaked advice or unsupported conclusions.
