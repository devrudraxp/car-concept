import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { Newsletter } from "@/components/Newsletter";
import { SectionHeading } from "@/components/Reveal";
import { TiltCard } from "@/components/GlassCard";
import { articles } from "@/data/content";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function JournalPage() {
  useDocumentTitle("Automotive News, Guides & Market Intelligence", "Read CAR CONCEPT explainers on EV range in India, on-road price breakups, automatic transmissions and used-car inspections.");
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero journal-hero"><div className="container-xxl"><span className="eyebrow"><i />The CAR CONCEPT journal</span><h1>Automotive intelligence.<br /><em>Written for the real world.</em></h1><p>News-style market guidance and durable ownership explainers—without fabricated breaking-news claims.</p></div></section>
      <section className="section-space pt-4"><div className="container-xxl"><SectionHeading eyebrow="Latest editorial collection" title="Four reads before your next decision." /><div className="journal-feature-grid">{articles.map((article, index) => <TiltCard key={article.slug} index={index} className={index === 0 ? "journal-feature first" : "journal-feature"}><Link to={`/journal/${article.slug}`}><div className="journal-feature-image"><img src={article.image} alt={article.title} loading={index === 0 ? "eager" : "lazy"} style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} /></div><div className="journal-feature-copy"><span>{article.category} · {article.readTime}</span><h2>{article.title}</h2><p>{article.excerpt}</p><strong>Read article <ArrowUpRight size={16} /></strong></div></Link></TiltCard>)}</div></div></section>
      <section className="section-space pt-0"><div className="container-xxl"><div className="newsletter-shell"><Newsletter /></div></div></section>
    </main>
  );
}
