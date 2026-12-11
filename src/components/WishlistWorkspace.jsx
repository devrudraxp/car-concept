import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { getCar } from "@/data/cars";
import { CarCard } from "./CarCard";
import { useGarage } from "./GarageProvider";

export function WishlistWorkspace() {
  const { cars, wishlist, hydrated } = useGarage();
  const saved = wishlist.map((slug) => getCar(slug, cars)).filter(Boolean);
  const suggestions = cars.filter((car) => car.featured && !wishlist.includes(car.slug)).slice(0, 3);

  return (
    <section className="section-space pt-4 wishlist-workspace">
      <div className="container-xxl">
        <div className="workspace-meta">
          <span>
            {hydrated ? `${saved.length} saved ${saved.length === 1 ? "vehicle" : "vehicles"}` : "Opening your garage…"}
          </span>
          {saved.length > 0 && (
            <Link to="/compare" className="text-link">
              Compare your shortlist <ArrowRight size={16} />
            </Link>
          )}
        </div>
        {!hydrated ? (
          <div className="workspace-loading">
            <span />
            <span />
            <span />
          </div>
        ) : saved.length ? (
          <motion.div layout className="row g-4">
            <AnimatePresence mode="popLayout">
              {saved.map((car, index) => (
                <motion.div layout key={car.slug} className="col-md-6 col-xl-4" exit={{ opacity: 0, scale: 0.9 }}>
                  <CarCard car={car} index={index} />
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        ) : (
          <div className="empty-garage">
            <motion.span initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <Heart size={40} strokeWidth={1.2} />
            </motion.span>
            <h2>Your garage is waiting.</h2>
            <p>Tap the heart on any vehicle to build a personal shortlist. Your selections persist in your session and browser.</p>
            <Link to="/products" className="btn-gold">
              Discover cars <ArrowRight size={17} />
            </Link>
          </div>
        )}
        {suggestions.length > 0 && (
          <div className="wishlist-suggestions">
            <div className="d-flex justify-content-between align-items-end mb-4">
              <div>
                <span className="eyebrow">
                  <i />A good place to begin
                </span>
                <h2>{saved.length ? "You may also like" : "Editor’s starting points"}</h2>
              </div>
              {saved.length > 0 && (
                <Link to="/products" className="text-link">
                  Explore all <ArrowRight size={16} />
                </Link>
              )}
            </div>
            <div className="row g-4">
              {suggestions.map((car, index) => (
                <div className="col-md-6 col-xl-4" key={car.slug}>
                  <CarCard car={car} index={index} />
                </div>
              ))}
            </div>
          </div>
        )}
        {saved.length > 0 && (
          <p className="storage-note">
            <Trash2 size={14} /> To remove a car, tap its filled heart. Clearing browser site data will also clear local cache.
          </p>
        )}
      </div>
    </section>
  );
}
