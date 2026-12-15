import { ArrowRight, ArrowUpRight, Calculator, Check, Headphones, KeyRound, MessageSquareText, Repeat2, SearchCheck, ShieldCheck, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { Hero } from "@/components/Hero";
import { StoryScene } from "@/components/StoryScene";
import { BrandCollections, CuratedCollection, MarketStats, TestimonialCarousel } from "@/components/HomeSections";
import { CarCard } from "@/components/CarCard";
import { RecentlyViewed } from "@/components/RecentlyViewed";
import { Newsletter } from "@/components/Newsletter";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { useGarage } from "@/components/GarageProvider";
import { articles, services, whyChoose } from "@/data/content";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { ChooserFlow } from "@/components/ChooserFlow";
import { TiltCard } from "@/components/GlassCard";

const serviceIcons = { key: KeyRound, repeat: Repeat2, message: MessageSquareText, calculator: Calculator, search: SearchCheck, headphones: Headphones };

export default function HomePage() {
  useDocumentTitle("");
  const { cars } = useGarage();
  const featured = cars.filter((car) => car.featured).slice(0, 4);
  return (
    <main id="main-content">
      <Hero />
      <section className="home-proof">
        <div className="container-xxl"><MarketStats /><p className="proof-disclaimer"><ShieldCheck size={15} /> Transparent estimates. Detailed comparisons. No invented dealer discounts.</p></div>
      </section>
      <ChooserFlow />
      <section className="section-space featured-section" id="featured">
        <div className="container-xxl">
          <div className="section-title-action"><SectionHeading eyebrow="Featured cars" title="The CAR CONCEPT selection." copy="Four distinctive answers to Indian driving—from the effortless city sedan to the born-electric flagship." /><Link to="/products" className="text-link">Explore all {cars.length} cars <ArrowUpRight size={17} /></Link></div>
          <div className="row g-4">{featured.map((car, index) => <div className="col-md-6 col-xl-3" key={car.slug}><CarCard car={car} index={index} /></div>)}</div>
        </div>
      </section>
      <StoryScene />
      <CuratedCollection />
      <BrandCollections />
      <section className="section-space why-section">
        <div className="container-xxl">
          <div className="row g-5 align-items-start">
            <div className="col-lg-5"><SectionHeading eyebrow="Why CAR CONCEPT" title="Luxury is knowing exactly what you’re choosing." copy="A premium experience is not more noise. It is better information, considered tools and the freedom to decide at your own pace." /><Link to="/about" className="btn-outline-light mt-4">Our point of view <ArrowRight size={16} /></Link></div>
            <div className="col-lg-7"><div className="why-grid">{whyChoose.map((item, index) => <TiltCard key={item.title} index={index} className="why-item"><span>0{index + 1}</span><div><h3>{item.title}</h3><p>{item.text}</p></div></TiltCard>)}</div></div>
          </div>
        </div>
      </section>
      <section className="section-space services-preview">
        <div className="container-xxl">
          <div className="section-title-action"><SectionHeading eyebrow="Ownership, considered" title="Beyond the shortlist." copy="Practical assistance for buying, financing, selling and understanding your next vehicle." /><Link to="/services" className="text-link">All services <ArrowUpRight size={17} /></Link></div>
          <div className="row g-3">{services.map((service, index) => {
            const Icon = serviceIcons[service.icon] || KeyRound;
            return <div className="col-md-6 col-lg-4" key={service.id}><TiltCard index={index} className="service-card"><div className="service-icon"><Icon size={23} /></div><span>{service.eyebrow}</span><h3>{service.title}</h3><p>{service.description}</p><Link to={`/services#${service.id}`} aria-label={`Learn about ${service.title}`}>Discover service <ArrowUpRight size={16} /></Link></TiltCard></div>;
          })}</div>
        </div>
      </section>
      <section className="section-space testimonial-home">
        <div className="container-xxl"><div className="row g-5 align-items-center"><div className="col-lg-5"><SectionHeading eyebrow="Buyer stories" title="Clarity feels different for everyone." copy="Illustrative purchase journeys about the decisions that matter: family space, charging access, driving feel and total cost. Not verified endorsements." /><div className="testimonial-rating"><span><Star fill="currentColor" size={18} /> 5.0</span><p>Six detailed buyer journeys<br />across seven Indian cities</p></div><Link to="/testimonials" className="text-link">Read every story <ArrowUpRight size={17} /></Link></div><div className="col-lg-7"><TestimonialCarousel /></div></div></div>
      </section>
      <RecentlyViewed />
      <section className="section-space journal-section" id="journal">
        <div className="container-xxl">
          <div className="section-title-action"><SectionHeading eyebrow="Automotive news & intelligence" title="Read before you drive." copy="Evergreen market explainers and buying updates, written to make your next showroom conversation more useful." /><Link to="/journal" className="text-link">Open the journal <ArrowUpRight size={17} /></Link></div>
          <div className="row g-4">{articles.map((article, index) => <div className="col-md-6 col-xl-3" key={article.slug}><TiltCard index={index}><Link to={`/journal/${article.slug}`} className="article-card"><div className="article-image"><img src={article.image} alt={article.title} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", position: "absolute", inset: 0 }} /></div><div className="article-copy"><span>{article.category} · {article.readTime}</span><h3>{article.title}</h3><p>{article.excerpt}</p><strong>Read the guide <ArrowUpRight size={15} /></strong></div></Link></TiltCard></div>)}</div>
        </div>
      </section>
      <section className="buy-sell-cta">
        <div className="container-xxl"><div className="row g-0">
          <div className="col-lg-6 buy-panel"><Reveal><span className="eyebrow"><i />Buying, made personal</span><h2>A shortlist built around your life.</h2><p>Request a consultation with your daily distance, passenger needs, body-style preferences and budget.</p><Link to="/contact?type=consultation" className="btn-gold">Request consultation <ArrowRight size={17} /></Link></Reveal></div>
          <div className="col-lg-6 sell-panel"><Reveal delay={0.1}><span className="eyebrow"><i />Selling, made methodical</span><h2>Prepare your current car properly.</h2><p>Use our documentation and inspection checklist, then send your vehicle details for selling assistance.</p><Link to="/services#selling" className="btn-outline-light">Plan my sale <ArrowRight size={17} /></Link></Reveal></div>
        </div></div>
      </section>
      <section className="section-space newsletter-section"><div className="container-xxl"><div className="newsletter-shell"><div className="newsletter-orbit" aria-hidden="true"><span /><span /></div><Newsletter /><div className="newsletter-checks"><span><Check size={15} /> Practical guides</span><span><Check size={15} /> Indian-market focus</span><span><Check size={15} /> No fabricated offers</span></div></div></div></section>
    </main>
  );
}
