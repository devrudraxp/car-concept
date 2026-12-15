import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Fuel, GitCompareArrows, Heart, Palette, Settings2, Users } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { FALLBACK_CAR_IMAGE } from "@/data/cars";
import { formatLakh, fullName } from "@/utils/formatters";
import { useGarage } from "./GarageProvider";

export function CarCard({ car, index = 0, compact = false }) {
  const { wishlist, compare, toggleWishlist, toggleCompare } = useGarage();
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [3.5, -3.5]), { stiffness: 220, damping: 24 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-3.5, 3.5]), { stiffness: 220, damping: 24 });
  const isSaved = wishlist.includes(car.slug);
  const isCompared = compare.includes(car.slug);

  // ---- In-card gallery carousel (front photo first, then up to 5 more) ----
  const gallery = Array.isArray(car.gallery) && car.gallery.length > 0 ? car.gallery : [car.image];
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchX = useRef(null);
  const total = gallery.length;
  const activeUrl = gallery[Math.min(active, total - 1)];
  const activeLabel = car.galleryLabels?.[active] || "Exterior";

  const goTo = (next) => {
    if (total < 2) return;
    const wrapped = ((next % total) + total) % total;
    setDirection(wrapped >= active ? 1 : -1);
    setActive(wrapped);
  };
  const step = (delta) => goTo(active + delta);

  function handleTilt(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty("--mx", `${px * 100}%`);
    event.currentTarget.style.setProperty("--my", `${py * 100}%`);
    if (reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    x.set(px - 0.5);
    y.set(py - 0.5);
  }

  const transmissionShort = car.transmission?.includes("Single-speed")
    ? "Automatic"
    : car.transmission?.split("/")[0]?.trim() || "Automatic";

  return (
    <motion.article
      className={`car-card ${compact ? "car-card-compact" : ""}`}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 34 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{
        duration: reduceMotion ? 0.12 : 0.6,
        delay: reduceMotion ? 0 : Math.min(index * 0.06, 0.24),
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{
        rotateX: reduceMotion ? 0 : rotateX,
        rotateY: reduceMotion ? 0 : rotateY,
        transformPerspective: 1200,
      }}
      onMouseMove={handleTilt}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <div
        className="car-card-media"
        onTouchStart={(event) => {
          touchX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current == null) return;
          const dx = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
          touchX.current = null;
          if (Math.abs(dx) > 42) step(dx < 0 ? 1 : -1);
        }}
      >
        <Link
          to={`/cars/${car.slug}`}
          aria-label={`View ${fullName(car)} details`}
          className="car-card-slides-link"
        >
          <motion.div className="car-card-slides" whileHover={reduceMotion ? undefined : { scale: 1.045 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}>
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.img
                key={`${car.slug}-${active}`}
                src={activeUrl}
                alt={`${fullName(car)} — ${activeLabel} photo`}
                className="fill-img car-card-slide-img"
                loading="lazy"
                custom={direction}
                initial={{ opacity: 0, x: reduceMotion ? 0 : direction * 56, scale: reduceMotion ? 1 : 1.04 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : direction * -40 }}
                transition={{ duration: reduceMotion ? 0.12 : 0.45, ease: [0.22, 1, 0.36, 1] }}
                onError={(event) => {
                  if (!event.currentTarget.dataset.fallback) {
                    event.currentTarget.dataset.fallback = "1";
                    event.currentTarget.src = FALLBACK_CAR_IMAGE;
                  }
                }}
              />
            </AnimatePresence>
          </motion.div>
        </Link>
        <div className="car-card-shade" />
        <div className="car-card-topline">
          <span className={`status-chip ${car.status === "Upcoming" ? "upcoming" : ""}`}>{car.status}</span>
          <motion.button
            type="button"
            className={`icon-btn heart-btn ${isSaved ? "active" : ""}`}
            onClick={() => toggleWishlist(car.slug)}
            aria-label={isSaved ? `Remove ${fullName(car)} from wishlist` : `Save ${fullName(car)} to wishlist`}
            aria-pressed={isSaved}
            whileTap={{ scale: 0.78 }}
          >
            <motion.span animate={isSaved ? { scale: [1, 1.4, 1] } : { scale: 1 }} transition={{ duration: 0.35 }}>
              <Heart size={19} fill={isSaved ? "currentColor" : "none"} />
            </motion.span>
          </motion.button>
        </div>
        {total > 1 && (
          <>
            <button type="button" className="car-card-arrow car-card-arrow-prev" onClick={() => step(-1)} aria-label={`Previous photo of ${fullName(car)}`}>
              <ChevronLeft size={20} />
            </button>
            <button type="button" className="car-card-arrow car-card-arrow-next" onClick={() => step(1)} aria-label={`Next photo of ${fullName(car)}`}>
              <ChevronRight size={20} />
            </button>
            <div className="car-card-dots" role="tablist" aria-label={`Photos of ${fullName(car)}`}>
              {gallery.map((url, i) => (
                <button
                  key={`${url}-${i}`}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={`Show photo ${i + 1} of ${total}: ${car.galleryLabels?.[i] || "Exterior"}`}
                  className={`car-card-dot ${i === active ? "active" : ""}`}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
            <span className="car-card-count" aria-hidden="true">
              {active + 1} / {total}
            </span>
          </>
        )}
        <span className="car-body-label">
          {car.color ? `${car.color} · ` : ""}{car.bodyType} · {car.year}
        </span>
      </div>
      <div className="car-card-body">
        <div className="car-card-title-row">
          <div>
            <span className="car-brand">{car.brand}</span>
            <h3>{car.model}</h3>
          </div>
          <span className="car-fuel-icon" title={car.fuel} aria-label={car.fuel}>
            <Fuel size={19} />
          </span>
        </div>
        <div className="car-mini-specs">
          <span>
            <Fuel size={15} /> {car.fuel}
          </span>
          <i />
          <span>
            <Settings2 size={15} /> {transmissionShort}
          </span>
          <i />
          <span>
            <Users size={15} /> {car.seats} seats
          </span>
          <i />
          <span>
            <Palette size={15} /> {car.color || car.bodyType}
          </span>
        </div>
        <div className="car-price-row">
          <div>
            <strong>{formatLakh(car.price)}</strong>
            <span>{car.status === "Upcoming" ? "Estimated launch price" : "Indicative ex-showroom"}</span>
          </div>
        </div>
        <div className="car-card-actions">
          <Link className="btn-gold car-explore-btn" to={`/cars/${car.slug}`} aria-label={`Explore ${fullName(car)} details`}>
            Explore Details <ArrowUpRight size={18} />
          </Link>
          <button
            type="button"
            className={`compare-card-btn2 ${isCompared ? "active" : ""}`}
            onClick={() => toggleCompare(car.slug)}
            aria-pressed={isCompared}
            aria-label={isCompared ? `Remove ${fullName(car)} from comparison` : `Add ${fullName(car)} to comparison`}
          >
            {isCompared ? <Check size={17} /> : <GitCompareArrows size={17} />}
            {isCompared ? "Compared" : "Compare"}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
