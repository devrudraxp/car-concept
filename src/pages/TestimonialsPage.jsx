import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Quote, Star } from "lucide-react";
import { SectionHeading } from "@/components/Reveal";
import { TiltCard } from "@/components/GlassCard";
import { testimonials as fallbackTestimonials } from "@/data/content";
import { carService } from "@/services/carService";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function TestimonialsPage() {
  useDocumentTitle("Indian Car Buyer Stories", "Read detailed CAR CONCEPT buyer journeys about family SUVs, electric cars, sedans, comparison tools and monthly-budget planning across India.");
  const [testimonials, setTestimonials] = useState(fallbackTestimonials);

  useEffect(() => {
    (async () => {
      try {
        const items = await carService.getTestimonials(true);
        if (Array.isArray(items) && items.length > 0) {
          setTestimonials(items.map((item) => ({
            name: item.name, city: item.city || "India", car: item.car || "", quote: item.quote, rating: Number(item.rating) || 5,
            initials: (item.name || "?").split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
          })));
        }
      } catch {
        // Keep editorial fallback when backend is offline.
      }
    })();
  }, []);

  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero testimonial-hero"><div className="container-xxl"><span className="eyebrow"><i />Customer testimonials</span><h1>Different journeys.<br /><em>The same clarity.</em></h1><p>Six buyer stories about the moment a long list of cars became a confident, practical shortlist.</p></div></section>
      <section className="section-space pt-4"><div className="container-xxl"><SectionHeading eyebrow="In their own words" title="What a considered purchase feels like." copy="Illustrative buyer journeys created to demonstrate typical research outcomes; they are not verified customer endorsements or aggregate-review claims." /><div className="row g-4">{testimonials.map((item, index) => <div className="col-md-6 col-lg-4" key={item.name}><TiltCard index={index} className="testimonial-card"><Quote size={34} strokeWidth={1} /><div className="stars" aria-label={`${item.rating} out of 5 stars`}>{Array.from({ length: item.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div><blockquote>“{item.quote}”</blockquote><div className="testimonial-author"><span className="avatar">{item.initials}</span><div><strong>{item.name}</strong><small>{item.city}</small><em>Researched {item.car}</em></div></div></TiltCard></div>)}</div><div className="testimonial-bottom-cta"><h2>Ready to write your own shortlist?</h2><p>Begin with the collection, save what fits and compare the differences that matter to you.</p><Link to="/products" className="btn-gold">Find your car <ArrowRight size={17} /></Link></div></div></section>
    </main>
  );
}
