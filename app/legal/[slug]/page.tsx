import Link from "next/link";

const pages: Record<string, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    intro: "This page explains how SupplyDesk handles information when distributors and dealers use the wholesale ordering workspace. Review and complete the marked business details before launch.",
    sections: [
      { heading: "Personal data we process", body: "Depending on your role and use of SupplyDesk, we may process: (1) account identifiers and contact details such as full name, email address and mobile number; (2) business details such as shop or distributor name, business address, city, PIN code and GST number; (3) account and access details such as user ID, role, authentication and security events; (4) transaction details such as delivery and billing addresses, order items, quantities, order notes, status history and payment references recorded by the distributor; and (5) support and privacy-request messages you submit. Do not send passwords, payment-card details or unrelated sensitive information in support messages." },
      { heading: "Purposes of processing", body: "We use these data categories to register and authenticate accounts; assign the correct dealer or distributor workspace; verify business onboarding and approvals; show the assigned catalogue; manage stock and wholesale orders; arrange delivery and order support; record business transactions; protect accounts and investigate misuse; respond to privacy requests and grievances; and meet applicable legal obligations. Data should not be reused for unrelated advertising or profiling without a separate lawful basis and any required notice or consent." },
      { heading: "How we process and share data", body: "SupplyDesk is built using Supabase services for authentication, database and storage and is intended to be hosted on Vercel. The actual production project, enabled services, processing regions, email provider, support provider, subprocessors and any international transfers must be verified and listed by the operator before launch. Distributors may receive dealer contact, order and delivery information needed to fulfil orders placed with them. Do not upload personal data belonging to another person unless you are authorised to do so." },
      { heading: "Retention and security", body: "We will retain personal data only for as long as necessary for the stated purpose or as required by applicable law, including legitimate transaction, tax, accounting, fraud-prevention and dispute records. The operator must define and implement category-specific retention periods, deletion schedules and legal holds before launch. Security controls include role-scoped access and database row-level security where configured; the operator must also verify access logging, monitoring, backup protection, incident response and processor contracts. No online service can promise absolute security." },
      { heading: "Your data rights and how to exercise them", body: "You may request access to information about your personal data, correction or completion, erasure where retention is not required by law, withdrawal of consent where consent is the basis for processing, and grievance redressal. You may also nominate another person to exercise your rights in the event of death or incapacity, as provided by applicable law. Sign in and use the Privacy Centre at /privacy-center to submit a request and download the account-data export currently available. Requests are reviewed by the operator; submission does not automatically erase records or cancel an order. Grievances must be resolved within a published period not exceeding 90 days. You may escalate an unresolved grievance through the Data Protection Board's applicable complaint mechanism. The operator must publish the current Board route and monitored grievance contact before launch." },
      { heading: "Children and guardian data", body: "SupplyDesk is intended for adult business users. Do not create an account for a person under 18 or submit a child's personal data. The operator must implement an age and guardian-consent process if the service ever knowingly processes children's personal data or data of persons who require a lawful guardian." },
      { heading: "Contact and grievance", body: "Business/legal name: [ADD REGISTERED BUSINESS NAME]. Grievance contact/officer: [ADD DESIGNATED NAME OR ROLE]. Email: [ADD MONITORED PRIVACY/GRIEVANCE EMAIL]. Postal address: [ADD BUSINESS ADDRESS]. These details must be completed and monitored before launch." },
      { heading: "Policy updates", body: "Effective date: 11 December 2026. We may update this notice when the service or legal requirements change. We will publish the effective date and a summary of material changes whenever this notice is updated." }
    ]
  },
  terms: {
    title: "Terms & Conditions",
    intro: "These terms govern access to SupplyDesk by distributors and dealers. They are a launch draft and require review against the actual business model and contracts.",
    sections: [
      { heading: "Accounts and access", body: "Users must provide accurate business and contact information, keep login credentials confidential and promptly report suspected unauthorised access. Distributor and dealer permissions are separate; users must not attempt to access another business's data or workspace." },
      { heading: "Catalogue and availability", body: "Product descriptions, images, prices, minimum order quantities and stock are supplied by the relevant distributor. Availability may change. A product shown in the catalogue is not a confirmed order until the order is accepted or otherwise confirmed under the distributor's stated process." },
      { heading: "Orders and pricing", body: "Review product quantities, unit labels, prices, taxes, delivery charges and the order total before submission. The distributor must clearly disclose applicable GST, shipping, handling and other charges before the dealer confirms an order. No undisclosed fee should be added." },
      { heading: "Payment and delivery", body: "Payment methods, payment due dates, delivery areas, delivery timelines, risk of loss and proof of delivery must be agreed and displayed by the distributor: [ADD ACTUAL PAYMENT AND DELIVERY TERMS]. SupplyDesk should not imply that it processes payments unless that functionality is enabled." },
      { heading: "Acceptable use", body: "Do not upload unlawful, misleading, infringing or malicious content; manipulate stock or order information; misuse another user's information; or interfere with the service." },
      { heading: "Suspension and termination", body: "Access may be restricted for suspected fraud, security threats, legal requirements or material breach, with appropriate notice where practicable." },
      { heading: "Business details and disputes", body: "Contracting business: [ADD REGISTERED BUSINESS NAME AND ADDRESS]. Governing law and jurisdiction: [OBTAIN LEGAL REVIEW AND ADD THE CORRECT INDIAN STATE/CITY]. Contact: [ADD BUSINESS EMAIL AND PHONE]." }
    ]
  },
  refunds: {
    title: "Refund, Cancellation & Returns",
    intro: "Wholesale orders may be subject to distributor-specific terms. Complete and publish the actual policy before accepting live orders.",
    sections: [
      { heading: "Order cancellation", body: "A dealer may request cancellation while an order is pending or being processed. The distributor must review the request and communicate whether it is accepted. Once dispatched or delivered, cancellation may no longer be available except as required by applicable law or the agreed policy." },
      { heading: "Damaged, incorrect or missing goods", body: "Report damaged, incorrect or missing items promptly with the order number, item details and supporting photographs where available. The distributor should state the reporting window and resolution process: [ADD ACTUAL TIME LIMIT AND PROCESS]." },
      { heading: "Refunds and credits", body: "State whether approved claims are resolved by refund, replacement or account credit, the payment route, and expected processing time: [ADD ACTUAL REFUND METHOD AND TIMELINE]. Do not promise a timeline that the business cannot meet." },
      { heading: "Non-returnable items", body: "List any genuinely non-returnable or made-to-order goods and explain the reason before order confirmation. Such terms do not override rights that cannot legally be excluded." },
      { heading: "How to raise a request", body: "Contact: [ADD SUPPORT EMAIL AND PHONE]. Include the order number, business name and issue. Grievance escalation: [ADD GRIEVANCE CONTACT]." }
    ]
  },
  cookies: {
    title: "Cookie & Storage Notice",
    intro: "SupplyDesk uses browser storage and may use cookies or similar technologies to keep the workspace secure and remember preferences.",
    sections: [
      { heading: "Essential storage", body: "Authentication/session storage, security controls and essential application preferences may be required for sign-in and core workspace functions. These cannot be switched off from the preference panel without affecting the service." },
      { heading: "Optional analytics", body: "Do not load optional analytics, advertising or non-essential tracking until the user has made a valid choice where consent is required. List each tool, provider, purpose and retention period here before enabling it: [ADD VERIFIED TOOLS OR STATE NONE]." },
      { heading: "Change your choice", body: "Use the Cookie preferences control in the website footer to review or change your optional cookie choice. Clearing browser storage may reset that choice." }
    ]
  }
};

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) return <main className="legal-page"><section className="legal-card"><h1>Page not found</h1><Link href="/">Return to SupplyDesk</Link></section></main>;
  return <main className="legal-page"><article className="legal-card">
    <Link className="legal-back" href="/">← Back to SupplyDesk</Link>
    <span className="legal-eyebrow">SUPPLYDESK · BUSINESS POLICIES</span>
    <h1>{page.title}</h1><p className="legal-intro">{page.intro}</p>
    <div className="legal-review-note"><strong>Pre-launch review required</strong><span>Replace every [ADD ...] placeholder, confirm the actual data flows and have the final policy reviewed for your business before launch.</span></div>
    {page.sections.map(section => <section className="legal-section" key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
    <p className="legal-updated">Last updated: 11 December 2026 · Next scheduled review: 11 April 2027</p>
    <Link className="legal-back" href="/">Return to workspace</Link>
  </article></main>;
}
