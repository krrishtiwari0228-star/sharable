import Link from "next/link";

const pages: Record<string, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  privacy: {
    title: "Privacy Policy",
    intro: "This page explains how SupplyDesk handles information when distributors and dealers use the wholesale ordering workspace. Review and complete the marked business details before launch.",
    sections: [
      { heading: "Information we collect", body: "Depending on how you use SupplyDesk, account information may include your name, business or shop name, email address, mobile number, business and delivery address, and account role. We process product catalogue, stock, cart, order, delivery and support information needed to operate the service. Authentication is handled through the configured authentication provider." },
      { heading: "Why we use it", body: "We use information to create and secure accounts, show the correct distributor or dealer workspace, manage product catalogues and stock, process and track orders, communicate service updates, prevent misuse and provide support. We should not collect information that is unrelated to these purposes." },
      { heading: "Sharing and service providers", body: "Information may be processed by infrastructure and service providers used to host the application, authenticate accounts, store business records, deliver messages or provide support. Add the actual providers and their purposes here before launch. Do not claim that no third parties are used unless that has been verified." },
      { heading: "Retention and security", body: "Keep information only for as long as needed for the stated purposes, contractual obligations, dispute handling and applicable law. Access should be limited by role and protected with appropriate technical and organisational safeguards. No online service can promise absolute security." },
      { heading: "Your choices and requests", body: "You may request access to, correction of or deletion of eligible personal information, withdraw consent where processing relies on consent, and raise a grievance using the contact details below. Some records may need to be retained where required by law or to complete or document an order." },
      { heading: "Children", body: "SupplyDesk is a business-to-business service intended for business users and is not designed for children." },
      { heading: "Contact and grievance", body: "Business/legal name: [ADD REGISTERED BUSINESS NAME]. Grievance contact/officer: [ADD DESIGNATED NAME OR ROLE]. Email: [ADD MONITORED PRIVACY/GRIEVANCE EMAIL]. Postal address: [ADD BUSINESS ADDRESS]. These details must be completed and monitored before launch." },
      { heading: "Policy updates", body: "We may update this notice when the service or legal requirements change. The effective date and material changes should be shown here: [ADD EFFECTIVE DATE]." }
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
    <p className="legal-updated">Last reviewed: [ADD EFFECTIVE DATE]</p>
    <Link className="legal-back" href="/">Return to workspace</Link>
  </article></main>;
}
