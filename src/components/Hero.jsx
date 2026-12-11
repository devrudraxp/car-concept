import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ArrowRight, Calculator, Search, ShieldCheck } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatLakh } from "@/utils/formatters";
import { useGarage } from "./GarageProvider";

export function Hero() {
  const target = useRef(null);
  const navigate = useNavigate();
  const { cars } = useGarage();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState("");
  const [bodyType, setBodyType] = useState("");
  const { scrollYProgress } = useScroll({ target, offset: ["start start", "end start"] });
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, reduceMotion ? 1.02 : 1.22]);
  const imageY = useTransform(scrollYProgress, [0, 1], [0, reduceMotion ? 0 : 100]);
  const clipPath = useTransform(
    scrollYProgress,
    [0, 0.85],
    ["inset(0% 0% 0% 0%)", reduceMotion ? "inset(0% 0% 0% 0%)" : "inset(10% 5% 10% 5% round 28px)"]
  );
  const copyY = useTransform(scrollYProgress, [0, 0.8], [0, reduceMotion ? 0 : -90]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.75], [1, reduceMotion ? 1 : 0.08]);

  const heroCar = useMemo(() => cars.find((car) => car.slug === "kia-seltos") ?? cars[0], [cars]);
  const bodyTypes = useMemo(() => Array.from(new Set(cars.map((car) => car.bodyType))).sort(), [cars]);

  function search(event) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (bodyType) params.set("category", bodyType);
    navigate(`/products?${params.toString()}`);
  }

  const line = (children, delay) => (
    <span className="hero-line">
      <motion.span
        initial={{ y: reduceMotion ? 0 : "110%" }}
        animate={{ y: 0 }}
        transition={{ duration: reduceMotion ? 0.1 : 1, delay: reduceMotion ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      >
        {children}
      </motion.span>
    </span>
  );

  return (
    <section className="cinematic-hero" ref={target}>
      <motion.div className="hero-media" style={{ scale: imageScale, y: imageY, clipPath }}>
        <img
          src={heroCar?.gallery?.[2] ?? heroCar?.image}
          alt="Kia Seltos driving through a contemporary architectural setting"
          className="fill-img"
        />
      </motion.div>
      <div className="hero-vignette" />
      <div className="hero-grain" />
      <motion.div
        className="hero-ambient one"
        animate={reduceMotion ? undefined : { x: [0, 45, 0], y: [0, -20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="container-xxl hero-container">
        <motion.div className="hero-copy" style={{ y: copyY, opacity: copyOpacity }}>
          <motion.div
            className="hero-kicker"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35, duration: 0.7 }}
          >
            <span>THE INDIA EDIT</span>
            <i />
            CURATED FOR 2026
          </motion.div>
          <h1>
            {line(<>Driven by</>, 0.15)}
            {line(<em>discernment.</em>, 0.28)}
          </h1>
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65, duration: 0.7 }}>
            Discover India&apos;s most considered cars. Compare what matters, understand the true cost, and choose with
            absolute clarity.
          </motion.p>
          <motion.div className="hero-ctas" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.78, duration: 0.65 }}>
            <Link to="/products" className="btn-gold btn-large">
              Explore the collection <ArrowRight size={18} />
            </Link>
            <Link to="/emi-calculator" className="btn-glass btn-large">
              <Calculator size={17} /> Plan your EMI
            </Link>
          </motion.div>
        </motion.div>

        {heroCar && (
          <motion.aside
            className="hero-feature-panel glass-panel"
            initial={{ opacity: 0, x: 45 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.9, duration: 0.8 }}
            style={{ opacity: copyOpacity }}
          >
            <div className="hero-feature-head">
              <span>IN FOCUS · 01</span>
              <span className="live-dot">EDITOR&apos;S PICK</span>
            </div>
            <span className="hero-feature-brand">{heroCar.brand}</span>
            <h2>{heroCar.model}</h2>
            <div className="hero-feature-specs">
              <span>
                <small>POWERTRAIN</small>Petrol / Diesel
              </span>
              <span>
                <small>SEATING</small>
                {heroCar.seats} adults
              </span>
            </div>
            <div className="hero-feature-price">
              <span>
                From <strong>{formatLakh(heroCar.price)}</strong>
              </span>
              <Link to={`/cars/${heroCar.slug}`} aria-label={`View ${heroCar.brand} ${heroCar.model}`}>
                <ArrowRight />
              </Link>
            </div>
            <p>
              <ShieldCheck size={14} /> Indicative ex-showroom estimate
            </p>
          </motion.aside>
        )}

        <motion.form
          className="hero-search glass-panel"
          onSubmit={search}
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.05, duration: 0.7 }}
        >
          <label>
            <Search size={20} />
            <span>
              <small>SEARCH THE COLLECTION</small>
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Brand, model or keyword"
              />
            </span>
          </label>
          <label className="hero-search-category">
            <span>
              <small>BODY STYLE</small>
              <select value={bodyType} onChange={(event) => setBodyType(event.target.value)}>
                <option value="">All categories</option>
                {bodyTypes.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </span>
          </label>
          <button type="submit" className="btn-gold">
            Find my car <ArrowRight size={17} />
          </button>
        </motion.form>
      </div>
      <motion.a href="#featured" className="hero-scroll" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.3 }}>
        <span>SCROLL TO DISCOVER</span>
        <i>
          <ArrowDown size={15} />
        </i>
      </motion.a>
      <div className="hero-watermark" aria-hidden="true">
        CAR CONCEPT
      </div>
    </section>
  );
}
