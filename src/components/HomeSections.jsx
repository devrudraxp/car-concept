import { AnimatePresence, animate, motion, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote, Star } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { testimonials as fallbackTestimonials } from "@/data/content";
import { carService } from "@/services/carService";
import { CarCard } from "./CarCard";
import { useGarage } from "./GarageProvider";
import { SectionHeading } from "./Reveal";

const tabs = [
  { id: "trending", label: "Trending in India" },
  { id: "new", label: "Newly launched" },
  { id: "upcoming", label: "Upcoming" },
  { id: "electric", label: "Electric collection" },
  { id: "budget", label: "Best budget cars" },
  { id: "suv", label: "Premium SUVs" },
  { id: "offers", label: "Offer watchlist" },
];

export function CuratedCollection() {
  const [active, setActive] = useState("trending");
  const { cars } = useGarage();
  const reduceMotion = useReducedMotion();

  const visible = useMemo(() => {
    const filtered =
      active === "offers"
        ? cars.filter((car) => car.offerCheck)
        : cars.filter((car) => Array.isArray(car.tags) && car.tags.includes(active));
    return [...filtered].sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  }, [active, cars]);

  return (
    <section className="section-space curated-section">
      <div className="container-xxl">
        <div className="section-title-action">
          <SectionHeading
            eyebrow="The living collection"
            title="What India is driving next."
            copy="Switch between focused edits. Every recommendation is generated from the same detailed vehicle dataset."
          />
          <Link className="text-link" to={`/products?collection=${active}`}>
            View full edit <ArrowUpRight size={17} />
          </Link>
        </div>
        <div className="collection-tabs" role="tablist" aria-label="Curated car collections">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              role="tab"
              aria-selected={active === tab.id}
              className={active === tab.id ? "active" : ""}
              onClick={() => setActive(tab.id)}
            >
              {tab.label}
              {active === tab.id && <motion.span layoutId="collection-tab" />}
            </button>
          ))}
        </div>
        {active === "offers" && (
          <div className="offer-note">
            <strong>Offer watchlist</strong>
            <span>
              Request a current dealer quotation for these models. CAR CONCEPT does not invent discounts or display
              unverified price drops.
            </span>
          </div>
        )}
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            className="row g-4"
            initial={{ opacity: 0, y: reduceMotion ? 0 : 22 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -12 }}
            transition={{ duration: reduceMotion ? 0.1 : 0.35 }}
          >
            {visible.map((car, index) => (
              <div className="col-md-6 col-xl-4" key={car.slug}>
                <CarCard car={car} index={index} />
              </div>
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

export function BrandCollections() {
  const { cars } = useGarage();
  const brands = useMemo(() => Array.from(new Set(cars.map((car) => car.brand))).sort(), [cars]);

  return (
    <section className="section-space brand-section">
      <div className="container-xxl">
        <SectionHeading
          eyebrow="Brand-wise collections"
          title="Find your familiar. Or a new favourite."
          copy={`Explore all ${brands.length} manufacturers in the CAR CONCEPT India edit.`}
          align="center"
        />
        <div className="brand-grid">
          {brands.map((brand, index) => {
            const count = cars.filter((car) => car.brand === brand).length;
            const initials = brand
              .replace("Mercedes-Benz India", "MB")
              .replace("Maruti Suzuki", "MS")
              .replace("Tata Motors", "T")
              .replace("BMW India", "BMW")
              .replace("Audi India", "A")
              .replace("MG Motor", "MG")
              .slice(0, 3)
              .toUpperCase();
            return (
              <motion.div
                key={brand}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: Math.min(index * 0.035, 0.3) }}
              >
                <Link to={`/products?brand=${encodeURIComponent(brand)}`} className="brand-tile">
                  <span>{initials}</span>
                  <strong>{brand}</strong>
                  <small>
                    {count} {count === 1 ? "vehicle" : "vehicles"}
                  </small>
                  <ArrowUpRight size={16} />
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Stat({ value, suffix, label }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const count = useMotionValue(0);
  const [display, setDisplay] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const unsubscribe = count.on("change", (latest) => setDisplay(Math.round(latest)));
    if (inView) animate(count, value, { duration: reduceMotion ? 0 : 1.5, ease: "easeOut" });
    return unsubscribe;
  }, [inView, count, value, reduceMotion]);

  return (
    <div className="stat-item" ref={ref}>
      <strong>
        {display}
        {suffix}
      </strong>
      <span>{label}</span>
    </div>
  );
}

export function MarketStats() {
  const { cars } = useGarage();
  const brandCount = useMemo(() => new Set(cars.map((car) => car.brand)).size, [cars]);
  const evCount = useMemo(() => cars.filter((car) => car.fuel === "Electric").length, [cars]);

  return (
    <div className="market-stats glass-panel">
      <Stat value={cars.length} label="Curated vehicles" />
      <Stat value={brandCount} label="Indian-market brands" />
      <Stat value={evCount} label="Electric choices" />
      <Stat value={3} label="Side-by-side comparison" />
    </div>
  );
}

export function TestimonialCarousel() {
  const [items, setItems] = useState(fallbackTestimonials);
  const [active, setActive] = useState(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let mounted = true;
    carService
      .getTestimonials()
      .then((list) => {
        if (mounted && Array.isArray(list) && list.length > 0) {
          setItems(list);
          setActive(0);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const item = items[active] ?? items[0];
  const move = (direction) => setActive((current) => (current + direction + items.length) % items.length);

  if (!item) return null;

  return (
    <div className="testimonial-carousel glass-panel">
      <Quote className="quote-icon" size={50} strokeWidth={1} />
      <AnimatePresence mode="wait">
        <motion.figure
          key={active}
          initial={{ opacity: 0, x: reduceMotion ? 0 : 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: reduceMotion ? 0 : -25 }}
          transition={{ duration: reduceMotion ? 0.1 : 0.35 }}
        >
          <div className="stars" aria-label={`${item.rating} out of 5 stars`}>
            {Array.from({ length: item.rating }).map((_, index) => (
              <Star key={index} size={16} fill="currentColor" />
            ))}
          </div>
          <blockquote>“{item.quote}”</blockquote>
          <figcaption>
            <span className="avatar">{item.initials}</span>
            <span>
              <strong>{item.name}</strong>
              <small>
                {item.city} · Researched {item.car}
              </small>
            </span>
          </figcaption>
        </motion.figure>
      </AnimatePresence>
      <div className="testimonial-controls">
        <span>
          {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </span>
        <div>
          <button onClick={() => move(-1)} aria-label="Previous testimonial">
            <ArrowLeft />
          </button>
          <button onClick={() => move(1)} aria-label="Next testimonial">
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
