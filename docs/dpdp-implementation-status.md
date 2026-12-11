# SupplyDesk — DPDP implementation status

Last engineering review: 11 December 2026  
Scope: repository branch `supplydesk-interface-v2`  
Status: **implementation in progress — not certified compliant**

This document tracks engineering work against the Digital Personal Data Protection Act, 2023 and the Digital Personal Data Protection Rules, 2025. It is not legal advice or a legal compliance certificate.

## Commencement timeline

The Rules were notified in the Gazette on 13 November 2025. Rules 1, 2 and 17–21 commenced on publication; Rule 4 commences one year after publication; Rules 3, 5–16, 22 and 23 commence eighteen months after publication. The Act's commencement notification similarly stages the substantive provisions, including sections 3–17, eighteen months after 13 November 2025.

For planning, the eighteen-month date is 13 May 2027. As of 9 December 2026, Rule 4 and section 6(9) (Consent Manager registration) have passed their one-year commencement date; SupplyDesk should not describe itself as a registered Consent Manager or offer that regulated service unless it separately qualifies and is registered. The substantive Data Fiduciary duties and rights are scheduled for the eighteen-month phase. The October 2026 Removal of Difficulties Order (S.O. 5458(E)) made textual corrections to sections 9(1) and 10(2)(c)(ii), but did not change the commencement schedule. Do not treat the staged commencement as permission to delay privacy engineering; complete implementation and legal review before the relevant provisions commence.

## Information Technology Act and SPDI transition

As of 11 December 2026, the IT Act, 2000 and the SPDI Rules, 2011 remain relevant during the DPDP transition. Section 44(2) of the DPDP Act, which omits IT Act section 43A, is scheduled to commence eighteen months after the 13 November 2025 notification (calculated as 13 May 2027). Re-check the official commencement position before relying on that date or changing the policy.

- SPDI Rule 4 is scheduled to commence after one year (13 November 2026) and requires a published privacy policy describing practices, categories of personal/sensitive data, purposes, disclosures and reasonable security practices. The website policy now includes a dedicated IT Act/SPDI section.
- SPDI categories include passwords, specified financial information (including bank-account and payment-instrument details), health information, medical records and biometrics. Confirm whether any production form, provider, log or integration collects or handles these categories. Do not assume that not displaying a field means the service provider never processes it.
- Where applicable, SPDI Rules 5–8 address lawful/necessary collection, prior consent and notice, use, retention, access/correction, grievance handling, disclosure, transfers and reasonable security practices. The PIB clarification distinguishes a processor providing services under contract to another legal entity from a body corporate collecting SPDI directly from the individual; map the actual contracts and roles with counsel.
- Section 43A liability and section 72A unlawful disclosure risks should be assessed while those provisions remain applicable.
- CERT-In Directions under section 70B may require covered entities to report specified cyber incidents within six hours and retain ICT logs securely for 180 days within India. This is a security-log obligation, not a blanket 180-day retention period for all personal data.
- Assess whether SupplyDesk is an intermediary under the IT Act and 2021 Intermediary Rules from its actual technical role, contractual relationships and features. Do not assert that the Rules apply or do not apply solely from the product software-only label.

The current policy text is a disclosure draft. Production data-flow verification, contracts, security evidence and Indian legal review remain required.

## Data inventory observed in repository

| Area | Personal data or potentially identifying data |
|---|---|
| Supabase Auth | Account UUID, email, authentication/session metadata |
| `profiles` | Full name, phone, email, account role |
| `dealer_profiles` | Shop name, contact name, address, city, PIN code, GST number, billing address, distributor assignment, approval status |
| `distributors` | Business name, owner ID, contact phone/email, billing address, GST number |
| `orders` | Dealer ID, delivery/billing address, dealer notes, order status and timestamps |
| `order_items` | Product and quantity snapshots linked to a dealer's order |
| `notifications` | Recipient ID, title, message, read state and timestamps |
| `payments` | Payment reference and amount associated with an order (verify actual live use) |
| Browser storage | Theme preference, demo data, and a user-scoped cart in session storage |
| Support/privacy requests | User-submitted descriptions and grievance details |

This inventory is based on the repository schema and source code, not a live production database inspection. Confirm actual production tables, enabled features, logs, backups, integrations and support workflows.

## Implemented on this branch

- Added a versioned privacy-notice acknowledgement record written by a database trigger when signup metadata confirms the notice was shown and terms were accepted. This is an acknowledgement record, **not proof of a valid purpose-specific consent**.
- Separated privacy-notice acknowledgement from Terms & Conditions acceptance in signup.
- Added authenticated Privacy Centre at `/privacy-center`.
- Added authenticated privacy request API for access, correction, erasure, withdrawal and grievance requests.
- Added a signed-in account-data export endpoint. It exports available profile, dealer/distributor profile, own dealer orders and items, notifications, privacy requests and notice acknowledgements, subject to RLS.
- Added RLS-protected request and acknowledgement tables. Request submitters cannot set their own processing status or operator response.
- Added an internal processor register table with contract and transfer-review status fields.
- Added profile field protections in the migration to prevent client-side role changes and dealer reassignment between distributors.
- Expanded the privacy notice to itemise data categories, purposes, sharing, rights and retention caveats.

## Operational requirements and implementation gates

- Grievances must be handled through a published process with an appropriate resolution period not exceeding 90 days under Rule 14(3). The application currently records requests but has no restricted operator queue, assignment, SLA tracking, response delivery or closure evidence; this remains a launch blocker.
- Publish a working contact channel for the person who answers processing questions. The legal identity, address and monitored grievance contact remain owner-supplied inputs and must not be fabricated.
- The Board complaint route must be described in the notice using the official mechanism available at launch; verify the current Board process and link before publication.
- Rules 6 and 7 require concrete safeguards and breach response, not merely database tables. The incident register is not detection, notification or a tested response process.

## Remaining work — required before claiming compliance

### 1. Lawful purpose, notice and consent
- Have Indian privacy counsel map each processing purpose to consent or a permitted legitimate use under the Act.
- Ensure a separate, itemised notice is presented before each consent request where consent is relied upon.
- Implement granular, purpose-specific consent records only for purposes that actually rely on consent. Do not treat the general privacy notice checkbox as blanket consent.
- Implement consent withdrawal with ease comparable to giving consent and ensure downstream processing stops where required.
- Add notice/consent versioning and a re-notice process for existing accounts before applicable commencement.

### 2. Data Principal rights
- The Privacy Centre currently accepts requests and exposes an account export.
- Build a restricted operator queue and verified identity checks for correction, erasure, withdrawal and grievance processing.
- Define response SLAs, escalation, grievance resolution and the required route for complaints to the Data Protection Board.
- Implement correction across source-of-truth tables and relevant processors.
- Implement erasure/anonymisation workflows with legal holds for tax, accounting, transaction and dispute records. Do not cascade-delete order evidence blindly.
- Add nominee workflow only if the business model and legal advice require the relevant right to be operationalised in the service.

### 3. Retention and deletion
- Create an approved retention schedule by data category, purpose and legal requirement.
- Implement scheduled deletion/anonymisation, processor deletion instructions and backup expiry controls.
- Define how inactive accounts, abandoned signups, closed orders, support records and security logs are treated.
- The current migration does not automatically erase account data; erasure requests are recorded for operator review.

### 4. Security safeguards and breach response
- Verify encryption in transit and at rest, key management, least-privilege access, MFA for privileged operators, secrets handling, backup recovery and vulnerability management.
- Enable and verify database/application access logging and monitoring. Determine how to preserve required security logs for the applicable one-year period without collecting unnecessary personal data.
- Create an incident response runbook with triage, containment, evidence preservation, impact assessment, affected-person communication and Board reporting.
- Test notification templates and escalation against the Rule 7 timelines, including prompt initial reporting and the required detailed follow-up.
- The current repository does not provide a complete breach detection or notification system.

### 5. Data processors and transfers
- Complete `privacy_processor_register` with actual Supabase, Vercel, email, analytics, support, monitoring and backup providers.
- Verify the production region for every service and any onward processing or international transfer.
- Review and execute processor agreements containing appropriate privacy, security, breach, deletion, audit and subprocessor terms.
- Do not assume a provider's default region or a marketing statement proves the location of the production data.

### 6. Data minimisation and product design
- Review every required signup field and remove fields not needed for the account's stated purpose.
- Do not collect children's data. If the product is ever used by children, obtain specialist legal advice and implement the applicable verifiable parental-consent and safeguards.
- Avoid collecting sensitive information in free-text order notes or privacy-request descriptions.
- Separate essential service messages from marketing and do not introduce tracking/marketing without a separate lawful basis and any required notice/consent.

## Apply the database migration

File: `supabase/privacy_foundation.sql`

1. Confirm the target is the correct existing Supabase project and take a verified backup.
2. Confirm the live schema contains `profiles`, `dealer_profiles`, `distributors`, and the `current_distributor_id()` function from the existing security setup.
3. Review the SQL with the database owner and privacy/security reviewer.
4. Apply it in Supabase SQL Editor during a controlled change window.
5. Verify RLS, grants, trigger creation, and test both dealer and distributor accounts.
6. Test that a dealer cannot change their approval status or distributor assignment and that a user cannot change their own role.
7. Test privacy request submission, cross-account isolation, and export completeness.

The migration has not been applied to the live Supabase database by this repository change.

## Owner inputs still required

- Registered legal entity/business name and full address.
- Privacy/grievance contact name or role, monitored email and postal contact.
- Actual support contact and response hours.
- Actual Supabase project region, Vercel region, email provider, monitoring/analytics providers, backup configuration and subprocessors.
- Approved retention periods and applicable tax/accounting record requirements.
- Confirm whether any marketing, analytics, advertising, third-party embeds or behavioural tracking are used.
- Legal review of the actual B2B contracting model, Data Fiduciary/Processor roles, notices, consent purposes, retention and grievance process.

## Verification

The repository changes must pass the branch's GitHub Actions build workflow and functional tests. The Privacy Centre is only a request intake and export interface; it does not itself complete the operator's legal obligations. Do not advertise SupplyDesk as DPDP-compliant until the remaining operational, provider, legal and production-database checks are completed and evidenced.


## Incident response runbook (minimum operational procedure)

1. **Report and preserve:** route suspected personal-data incidents immediately to the designated security/privacy owner. Preserve relevant application, database, hosting and identity-provider logs; restrict access to evidence.
2. **Contain:** revoke exposed credentials/tokens, isolate affected integrations or accounts, close the access path and preserve service continuity where safe.
3. **Assess:** record discovery time, likely start/end, systems, data categories, affected people, processors, geography, consequences and confidence level. Do not wait for a complete investigation before escalating.
4. **Notify:** when Rule 7 applies, notify affected Data Principals without delay with the nature/extent/timing, likely consequences, mitigation, protective steps and a contact person. Notify the Board without delay and provide the detailed follow-up within 72 hours, unless the Board grants more time.
5. **Remediate:** document root cause, corrective controls, processor actions, recovery validation and recurrence prevention.
6. **Close and learn:** retain decision records, notification evidence, timelines and approvals; run a post-incident review and update risk controls.

This runbook is a documented procedure only. SupplyDesk still needs a named incident owner, monitored reporting channel, alerting/log integrations, notification templates, escalation coverage and a tabletop test before it can be treated as operational.

## Release gates

Do not launch or claim compliance until all of the following are evidenced: (a) legal operator and Data Fiduciary role confirmed; (b) legal notice and grievance details completed and reviewed; (c) actual production data inventory and processor/region register verified; (d) production schema migration reviewed and applied with backup; (e) request queue and consent withdrawal operational; (f) approved retention schedule and tested deletion/legal-hold workflows; (g) security safeguards and one-year log retention configured; (h) incident response and statutory notification process tested; (i) access-control, export, correction and erasure tests pass for dealer and distributor roles; and (j) counsel review completed.
