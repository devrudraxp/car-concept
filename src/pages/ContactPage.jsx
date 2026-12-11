import { useSearchParams } from "react-router-dom";
import { Database, Globe2, ShieldCheck } from "lucide-react";
import { ContactChannels } from "@/components/ContactChannels";
import { EnquiryForm } from "@/components/EnquiryForm";
import { SectionHeading } from "@/components/Reveal";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function ContactPage() {
  useDocumentTitle("Contact & Request a Callback", "Send a validated CAR CONCEPT vehicle enquiry, request a callback or prepare a WhatsApp message. Success is confirmed only after a real database write.");
  const [searchParams] = useSearchParams();
  const type = searchParams.get("type");
  const intent = type === "consultation" ? "consultation" : type === "callback" ? "callback" : "contact";
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero contact-hero"><div className="container-xxl"><span className="eyebrow"><i />CAR CONCEPT enquiry desk</span><h1>Let’s talk about<br /><em>your next drive.</em></h1><p>A vehicle question, a callback request or a selling-assistance brief—start with the details that matter to you.</p></div></section>
      <section className="section-space pt-4 contact-main"><div className="container-xxl"><div className="row g-5"><div className="col-lg-5"><SectionHeading eyebrow="Contact information" title="Digital-first. India-focused." copy="CAR CONCEPT is a web-development pair project, not a physical dealership. We therefore do not publish an invented showroom address, map, phone number or social profile." /><div className="contact-info-list"><div><Globe2 size={20} /><span><strong>Coverage</strong><small>Indian-market vehicle research and comparison</small></span></div><div><Database size={20} /><span><strong>Primary contact channel</strong><small>Secure website form with PostgreSQL-backed receipt</small></span></div><div><ShieldCheck size={20} /><span><strong>Honest response status</strong><small>No claim of dealer booking, financing approval or automatic WhatsApp submission</small></span></div></div><h2 className="contact-share-title">Social & sharing</h2><ContactChannels /></div><div className="col-lg-7"><EnquiryForm type={intent} title={intent === "consultation" ? "Request a vehicle consultation." : intent === "callback" ? "Request a callback." : "Send the CAR CONCEPT team a message."} /></div></div></div></section>
    </main>
  );
}
