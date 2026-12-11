import { Link } from "react-router-dom";
import { ArrowRight, Compass, Eye, ShieldCheck } from "lucide-react";
import { MarketStats } from "@/components/HomeSections";
import { SectionHeading } from "@/components/Reveal";
import { TiltCard } from "@/components/GlassCard";
import { whyChoose } from "@/data/content";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function AboutPage() {
  useDocumentTitle("About Our India-First Automotive Vision", "Meet CAR CONCEPT: a premium India-first automobile research, comparison and ownership-planning platform.");
  return (
    <main id="main-content" className="inner-page">
      <section className="about-hero">
        <div className="about-hero-image"><img src="https://images.pexels.com/photos/4756885/pexels-photo-4756885.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=1100&w=1900" alt="Premium black performance cars in a considered architectural garage" style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} /></div>
        <div className="container-xxl"><div><span className="eyebrow"><i />About CAR CONCEPT</span><h1>Automotive choice,<br /><em>elevated by clarity.</em></h1><p>We believe premium is not a badge or a price bracket. It is the feeling of understanding every option before you make a decision.</p><Link to="/products" className="btn-gold">Explore our collection <ArrowRight size={17} /></Link></div></div>
      </section>
      <section className="section-space about-intro"><div className="container-xxl"><div className="row g-5"><div className="col-lg-5"><SectionHeading eyebrow="Our introduction" title="Built in India. Focused on the Indian driver." /></div><div className="col-lg-7 about-intro-copy"><p>CAR CONCEPT is an India-first digital automobile marketplace concept that brings discovery, detailed comparison and ownership planning into one coherent experience. The collection spans accessible hatchbacks, family sedans, rugged SUVs, people movers, electric vehicles and Indian luxury-car nameplates.</p><p>Every price is presented in Indian Rupees and explicitly treated as an illustrative estimate. Every enquiry success state is tied to a real database write. Those choices reflect our central idea: beautiful technology should make information clearer, not make claims louder.</p><div className="project-signature"><span>PROJECT INFORMATION</span><strong>Batch 2 · Pair Project · 2 Members</strong><small>Mentor: Vidhi Patel · Domain: Web Development</small></div></div></div></div></section>
      <section className="section-space mission-section"><div className="container-xxl"><div className="row g-4"><div className="col-lg-6"><TiltCard index={0} className="mission-card"><Compass size={30} strokeWidth={1.2} /><span>OUR MISSION</span><h2>Make complex car decisions feel remarkably clear.</h2><p>Translate specifications, prices and finance into tools that respond to a buyer’s real routine: passengers, roads, running distance, charging access and monthly budget.</p></TiltCard></div><div className="col-lg-6"><TiltCard index={1} className="mission-card"><Eye size={30} strokeWidth={1.2} /><span>OUR VISION</span><h2>A more transparent way to research cars in India.</h2><p>A marketplace where indicative data is never confused with a live quote, useful guidance is easy to find and digital craft serves the decision instead of distracting from it.</p></TiltCard></div></div></div></section>
      <section className="section-space about-stats"><div className="container-xxl"><SectionHeading eyebrow="The collection in numbers" title="Real counts. No inflated showroom claims." copy="These figures are derived directly from the vehicle catalogue and product capabilities." align="center" /><MarketStats /></div></section>
      <section className="section-space about-values"><div className="container-xxl"><div className="row g-5"><div className="col-lg-4"><SectionHeading eyebrow="Why choose us" title="Principles before polish." copy="The interface is cinematic, but the underlying rules are deliberately grounded." /></div><div className="col-lg-8"><div className="about-value-list">{whyChoose.map((item, index) => <TiltCard key={item.title} index={index} className="about-value-item"><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.text}</p></div><ShieldCheck size={20} /></TiltCard>)}</div></div></div></div></section>
      <section className="about-closing"><div className="container-xxl"><span>THE ROAD AHEAD</span><h2>Less guesswork.<br /><em>More good driving.</em></h2><Link to="/contact" className="btn-outline-light">Start a conversation <ArrowRight size={17} /></Link></div></section>
    </main>
  );
}
