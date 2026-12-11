import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const sections = [
  { t: "Browser garage storage", c: "Wishlist vehicles, comparison selections, recently viewed vehicles and EMI scenarios are stored in localStorage in your current browser. They are not attached to an account and are not transmitted by the garage feature. You can remove them through the interface or by clearing this site’s browser data." },
  { t: "Enquiries and callbacks", c: "When you submit an enquiry, the server receives your name, mobile number, email, selected vehicle, message and enquiry intent. Valid requests are stored in the PostgreSQL enquiries table so the request can be followed up. A reference is generated only after a successful database insert." },
  { t: "Newsletter subscriptions", c: "The newsletter form stores your email address in a separate subscriber table. Duplicate subscriptions are recognised. To request removal, use the contact form and include the subscribed email address in your message." },
  { t: "WhatsApp and external sharing", c: "WhatsApp, LinkedIn, email and native sharing actions open services you choose. The WhatsApp hand-off prepares a draft only; you select the recipient and press send. External services have their own privacy practices. CAR CONCEPT does not claim that using a share link submits a website enquiry." },
  { t: "Vehicle and finance information", c: "Prices and specifications are indicative editorial estimates. EMI results are calculated in your browser and are not a credit application. No loan eligibility, dealer booking, live inventory or current discount is inferred from your use of these tools." },
  { t: "Project contact", c: "CAR CONCEPT is a Batch 2 web-development pair project mentored by Vidhi Patel. It is not presented as a physical dealership and does not publish an invented business address. Use the website contact form for questions about submitted information." },
];

export default function PrivacyPage() {
  useDocumentTitle("Privacy & Data Use", "How CAR CONCEPT handles browser garage data, enquiries and newsletter subscriptions.");
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero"><div className="container-xxl"><span className="eyebrow"><i />Privacy, in plain language</span><h1>Your research.<br /><em>Your information.</em></h1><p>This project uses only the browser storage and submitted form data needed for its visible features.</p></div></section>
      <article className="section-space"><div className="container article-sections">{sections.map((section, index) => <section key={section.t}><span>0{index + 1}</span><h2>{section.t}</h2><p>{section.c}</p></section>)}</div></article>
    </main>
  );
}
