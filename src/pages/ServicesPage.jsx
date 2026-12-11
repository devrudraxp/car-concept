import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Calculator, Check, Headphones, KeyRound, MessageSquareText, Repeat2, SearchCheck } from "lucide-react";
import { SectionHeading } from "@/components/Reveal";
import { TiltCard } from "@/components/GlassCard";
import { ServiceEnquiry } from "@/components/ServiceEnquiry";
import { services } from "@/data/content";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

const icons = { key: KeyRound, repeat: Repeat2, message: MessageSquareText, calculator: Calculator, search: SearchCheck, headphones: Headphones };

export default function ServicesPage() {
  useDocumentTitle("Car Buying, Selling & Finance Assistance", "Explore CAR CONCEPT buying assistance, selling preparation, vehicle consultation, car finance tools, used-car checklists and database-backed callback requests.");
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero services-hero"><div className="container-xxl"><span className="eyebrow"><i />Services for the whole journey</span><h1>Before the keys.<br /><em>And well beyond.</em></h1><p>Practical assistance for choosing, financing, inspecting and preparing to sell—connected to tools you can actually use.</p></div></section>
      <section className="section-space service-catalogue"><div className="container-xxl"><SectionHeading eyebrow="Our expertise" title="Six ways to move forward." copy="Each service has a defined outcome, a useful checklist and a clear next action." />{services.map((service, index) => { const Icon = icons[service.icon] || KeyRound; return <TiltCard key={service.id} index={index} className="service-detail-row"><div id={service.id} className="service-anchor" /><div className="service-detail-number">0{index + 1}</div><div className="service-detail-icon"><Icon size={26} /></div><div className="service-detail-copy"><span>{service.eyebrow}</span><h2>{service.title}</h2><p>{service.description}</p></div><ul>{service.features.map((feature) => <li key={feature}><Check size={15} />{feature}</li>)}</ul><div className="service-detail-action">{service.id === "finance" ? <Link to="/emi-calculator">Open finance tools <ArrowUpRight size={16} /></Link> : service.id === "used-cars" ? <Link to="/journal/used-car-inspection-checklist">Read inspection guide <ArrowUpRight size={16} /></Link> : <a href="#assistance">Request assistance <ArrowUpRight size={16} /></a>}</div></TiltCard>; })}</div></section>
      <section className="section-space service-process"><div className="container-xxl"><SectionHeading eyebrow="How assistance works" title="A simple, accountable process." /><div className="row g-4">{[{ n: "01", t: "Share your brief", c: "Choose buying, selling or callback intent and add the vehicle, budget or ownership context that matters." }, { n: "02", t: "Receive a real reference", c: "The interface confirms success only after PostgreSQL accepts your enquiry, then displays a unique reference." }, { n: "03", t: "Continue with clarity", c: "Use the reference for follow-up. WhatsApp remains a separate, user-reviewed draft rather than a hidden automatic submission." }].map((step, index) => <div className="col-md-4" key={step.n}><TiltCard index={index} className="process-step"><span>{step.n}</span><h3>{step.t}</h3><p>{step.c}</p></TiltCard></div>)}</div></div></section>
      <section className="section-space service-enquiry-section" id="assistance"><div className="container-xxl"><div className="row g-5"><div className="col-lg-4"><SectionHeading eyebrow="Customer enquiry & callbacks" title="Choose the conversation you need." copy="Switch intent without losing the underlying validation or honest database-backed receipt." /><Link to="/faqs" className="text-link">Read enquiry FAQs <ArrowRight size={16} /></Link></div><div className="col-lg-8"><ServiceEnquiry /></div></div></div></section>
    </main>
  );
}

