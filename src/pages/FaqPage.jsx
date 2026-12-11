import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { FaqExplorer } from "@/components/FaqExplorer";
import { faqs } from "@/data/content";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function FaqPage() {
  useDocumentTitle("Car Buying, EMI & EV FAQs India", "Clear answers about indicative car prices, on-road costs, EMI calculations, electric range, wishlist storage, comparison and CAR CONCEPT enquiries.");
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) };
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero faq-hero"><div className="container-xxl"><span className="eyebrow"><i />Useful answers, upfront</span><h1>Questions are part<br />of a <em>good decision.</em></h1><p>Search by topic or explore buying, finance, electric vehicles, garage tools and enquiries.</p></div></section>
      <section className="section-space pt-4"><div className="container-xxl"><FaqExplorer /><div className="faq-contact-cta"><div><span>Still deciding?</span><h2>Ask a question that is specific to your drive.</h2></div><Link to="/contact" className="btn-gold">Contact the enquiry desk <ArrowRight size={17} /></Link></div></div></section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </main>
  );
}
