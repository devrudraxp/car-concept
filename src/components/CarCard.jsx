import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight, Check, Fuel, GitCompareArrows, Heart, Users } from "lucide-react";
import { Link } from "react-router-dom";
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
      <div className="car-card-media">
        <Link to={`/cars/${car.slug}`} aria-label={`View ${fullName(car)} details`}>
          <img
            src={car.image}
            alt={`${fullName(car)} ${car.bodyType.toLowerCase()} editorial view`}
            className="fill-img"
            loading="lazy"
          />
        </Link>
        <div className="car-card-shade" />
        <div className="car-card-topline">
          <span className={`status-chip ${car.status === "Upcoming" ? "upcoming" : ""}`}>{car.status}</span>
          <motion.button
            className={`icon-btn heart-btn ${isSaved ? "active" : ""}`}
            onClick={() => toggleWishlist(car.slug)}
            aria-label={isSaved ? `Remove ${fullName(car)} from wishlist` : `Save ${fullName(car)} to wishlist`}
            aria-pressed={isSaved}
            whileTap={{ scale: 0.78 }}
          >
            <motion.span animate={isSaved ? { scale: [1, 1.4, 1] } : { scale: 1 }} transition={{ duration: 0.35 }}>
              <Heart size={18} fill={isSaved ? "currentColor" : "none"} />
            </motion.span>
          </motion.button>
        </div>
        <span className="car-body-label">
          {car.bodyType} · {car.year}
        </span>
      </div>
      <div className="car-card-body">
        <div className="car-card-title-row">
          <div>
            <span className="car-brand">{car.brand}</span>
            <h3>{car.model}</h3>
          </div>
          <span className="car-fuel-icon" title={car.fuel}>
            <Fuel size={17} />
          </span>
        </div>
        <div className="car-mini-specs">
          <span>{car.fuel}</span>
          <i />
          <span>{car.transmission.includes("Single-speed") ? "Automatic" : car.transmission.split("/")[0].trim()}</span>
          <i />
          <span>
            <Users size={13} /> {car.seats}
          </span>
        </div>
        <div className="car-price-row">
          <div>
            <strong>{formatLakh(car.price)}</strong>
            <span>{car.status === "Upcoming" ? "Estimated launch price" : "Indicative ex-showroom"}</span>
          </div>
          <Link className="round-arrow" to={`/cars/${car.slug}`} aria-label={`Explore ${fullName(car)}`}>
            <ArrowUpRight size={20} />
          </Link>
        </div>
        <button
          className={`compare-card-btn ${isCompared ? "active" : ""}`}
          onClick={() => toggleCompare(car.slug)}
          aria-pressed={isCompared}
        >
          {isCompared ? <Check size={15} /> : <GitCompareArrows size={15} />}
          {isCompared ? "Added to compare" : "Add to compare"}
        </button>
      </div>
    </motion.article>
  );
}
