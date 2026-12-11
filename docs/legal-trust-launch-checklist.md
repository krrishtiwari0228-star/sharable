# SupplyDesk legal and trust checklist

This checklist tracks the 17-point legal prompt supplied for the pre-launch review. It is an implementation tracker, not a legal opinion or a claim of statutory compliance.

## Implemented in this branch

1. **Privacy Policy page** — `/legal/privacy` added as a draft. It describes the account, business, catalogue and order data currently visible in the application source.
2. **Terms & Conditions page** — `/legal/terms` added as a draft covering accounts, catalogues, orders, pricing and acceptable use.
3. **Refund & Cancellation page** — `/legal/refunds` added as a draft covering cancellation requests, damaged/incorrect goods and refunds/credits.
4. **Cookie consent** — preference banner added with accept, reject optional and custom analytics choice. Preference stored locally in the browser. Essential session storage remains necessary.
5. **Consent checkbox on data-submission forms** — required checkbox added to signup; required order-terms confirmation added before order submission. Product form also requires an image-rights declaration.
8. **Business details in footer** — About, Contact and Pricing links added. Actual legal business details remain placeholders until supplied.
9. **Grievance details** — privacy policy and contact page include explicit placeholders for a monitored grievance contact and email.
10. **Fake reviews** — no testimonial/review widget was identified in the inspected main application page; confirm any externally supplied marketing content before launch.
11. **Unsupported “India's No. 1” claims** — no such claim was identified in the inspected application page. Marketing copy must remain evidence-backed.
12. **Fake countdown timers** — no countdown timer was identified in the inspected application page.
13. **Hidden charges** — checkout now labels the displayed amount as product subtotal and states that applicable GST, delivery or handling charges must be disclosed before order acceptance. The app currently does not calculate those charges in the checkout UI.
14. **Image copyrights** — product form requires the uploader to confirm ownership or permission. This is an attestation, not automated copyright verification.
15. **Image alt text** — product catalogue image uses the product name as alt text. Audit all future uploaded/editorial images and decorative images before launch.
17. **About, Contact & Pricing pages** — `/info/about`, `/info/contact` and `/info/pricing` added.

## Still requires owner input or verification

6. **DPDP Act / data minimisation** — review every collected field, purpose, retention period, deletion flow, consent basis and data processor. The policy draft is not a complete DPDP compliance assessment.
7. **Analytics and third-party embeds** — inspect every production script, SDK, pixel, embed and provider configuration. Optional analytics must remain disabled until consent is collected where required. The current banner is preference UI; it does not itself block third-party scripts.
8. **Registered business name and address** — replace all `[ADD ...]` placeholders with the actual legal details.
9. **Grievance officer/contact** — appoint the appropriate contact, add real contact information and ensure the inbox is monitored.
13. **Tax and delivery rules** — confirm whether displayed product prices include GST and how delivery/handling charges are calculated. Update order confirmation to show the final payable amount before acceptance/payment.
14. **Image provenance** — retain proof/licences for supplier catalogue photos and check any third-party assets.
15. **Alt text coverage** — test every non-decorative image in the product detail page, upload previews and informational pages.
16. **Indian law review** — obtain a qualified review of the final terms, privacy notice, consumer/e-commerce applicability, tax disclosures and grievance process for the actual SupplyDesk business model.
17. **Contact and pricing accuracy** — supply real email, phone, support hours, subscription/access pricing and refund timelines.

## IT Act / SPDI / CERT-In checks

- Confirm whether SupplyDesk or its operator is a body corporate handling SPDI and identify whether it collects directly from individuals or processes it under contract for distributor businesses.
- Audit authentication, payment, support, telemetry and integrations for passwords, bank/card/payment-instrument details, health information, medical records and biometrics; remove unnecessary collection.
- Ensure the published Privacy Policy identifies data categories, purposes, disclosures and security practices as required by applicable SPDI Rules.
- Where SPDI Rules 5–8 apply, implement the required consent/notice, lawful-purpose and necessity checks, withdrawal/opt-out, disclosure and transfer controls, retention, access/correction, grievance handling and documented security programme.
- Determine whether the IT Act 2021 Intermediary Rules apply to SupplyDesk actual role; document the legal analysis and add required user-facing rules, agreement and grievance details only if applicable.
- Assess CERT-In coverage; assign an incident point of contact, enable time-synchronised ICT logs, retain required logs securely for 180 days within India, and test the six-hour reporting escalation for reportable incidents.
- Re-check the DPDP Act section 44(2) commencement and resulting amendment to IT Act section 43A before 13 May 2027; update the policy and controls when the law changes.

## Required before launch

- Replace every `[ADD ...]` placeholder in `app/legal/[slug]/page.tsx` and `app/info/[slug]/page.tsx`.
- Confirm actual Supabase/Auth, hosting, storage, email and analytics providers and update the privacy/cookie notices.
- Confirm the cookie banner blocks optional analytics/embeds before they load; the current branch adds preference collection only.
- Confirm the final GST, delivery, cancellation, return and refund terms with the distributor/operator.
- Test signup consent, checkout consent, cookie accept/reject/custom, footer links and all policy routes.
- Run `npm run lint`, `npm test` and `npm run build` with the project's configured environment.

**Do not describe SupplyDesk as legally compliant until the outstanding verification and business details are completed.**
