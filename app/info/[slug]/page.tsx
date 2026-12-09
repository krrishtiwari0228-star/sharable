import Link from "next/link";

const pages: Record<string, { title: string; intro: string; sections: { heading: string; body: string }[] }> = {
  about: { title: "About SupplyDesk", intro: "A wholesale homeware workspace designed to help distributors manage catalogues, stock and dealer orders in one place.", sections: [
    { heading: "For distributors", body: "Publish products, maintain stock and pricing, review incoming dealer orders and follow fulfilment from a dedicated workspace." },
    { heading: "For dealers", body: "Browse the catalogue shared by your distributor, build bulk orders and track order progress from your dealer workspace." },
    { heading: "Who operates SupplyDesk?", body: "[ADD REGISTERED BUSINESS / OPERATOR NAME, BUSINESS ADDRESS AND VERIFIED CONTACT DETAILS BEFORE LAUNCH]." }
  ]},
  contact: { title: "Contact SupplyDesk", intro: "For account, catalogue, order or privacy questions, contact the SupplyDesk team using the verified details below.", sections: [
    { heading: "Business support", body: "Email: [ADD MONITORED SUPPORT EMAIL]. Phone: [ADD VERIFIED BUSINESS PHONE]. Hours: [ADD SUPPORT HOURS AND TIME ZONE]." },
    { heading: "Business address", body: "[ADD REGISTERED BUSINESS NAME AND FULL POSTAL ADDRESS]." },
    { heading: "Privacy and grievances", body: "Grievance contact: [ADD DESIGNATED NAME OR ROLE]. Email: [ADD MONITORED GRIEVANCE EMAIL]." }
  ]},
  pricing: { title: "Pricing & charges", intro: "SupplyDesk displays distributor-provided wholesale prices. Confirm all applicable charges before placing an order.", sections: [
    { heading: "Platform access", body: "[ADD WHETHER DEALER AND DISTRIBUTOR ACCESS IS FREE, SUBSCRIPTION-BASED OR OTHERWISE PRICED. Do not publish an unverified price.]" },
    { heading: "Product prices and taxes", body: "Product prices are shown in INR and are supplied by the relevant distributor. Each distributor must state whether displayed prices include or exclude GST and show applicable tax details before order confirmation." },
    { heading: "Delivery and other charges", body: "Delivery, handling, packaging and other applicable charges must be disclosed before a dealer confirms an order. No hidden charges." }
  ]}
};

export default async function InfoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pages[slug];
  if (!page) return <main className="legal-page"><section className="legal-card"><h1>Page not found</h1><Link href="/">Return to SupplyDesk</Link></section></main>;
  return <main className="legal-page"><article className="legal-card">
    <Link className="legal-back" href="/">← Back to SupplyDesk</Link><span className="legal-eyebrow">SUPPLYDESK · INFORMATION</span>
    <h1>{page.title}</h1><p className="legal-intro">{page.intro}</p>
    {page.sections.map(section=><section className="legal-section" key={section.heading}><h2>{section.heading}</h2><p>{section.body}</p></section>)}
    <Link className="legal-back" href="/">Return to workspace</Link>
  </article></main>;
}
