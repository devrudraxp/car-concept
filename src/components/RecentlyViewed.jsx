import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { getCar } from "@/data/cars";
import { CarCard } from "./CarCard";
import { useGarage } from "./GarageProvider";
import { SectionHeading } from "./Reveal";

export function RecentlyViewed({ exclude }) {
  const { cars, recentlyViewed, clearRecentlyViewed, hydrated } = useGarage();
  const viewed = recentlyViewed
    .filter((slug) => slug !== exclude)
    .map((slug) => getCar(slug, cars))
    .filter(Boolean)
    .slice(0, 3);

  if (!hydrated || viewed.length === 0) return null;

  return (
    <section className="section-space recently-viewed-section">
      <div className="container-xxl">
        <div className="d-flex align-items-end justify-content-between gap-3 mb-4">
          <SectionHeading
            eyebrow="Your browsing trail"
            title="Recently viewed"
            copy="Pick up your research where you left off."
          />
          <button className="text-btn flex-shrink-0" onClick={clearRecentlyViewed}>
            <Trash2 size={15} /> Clear history
          </button>
        </div>
        <AnimatePresence mode="popLayout">
          <div className="row g-4">
            {viewed.map((car, index) => (
              <motion.div layout key={car.slug} className="col-md-6 col-xl-4" exit={{ opacity: 0, scale: 0.95 }}>
                <CarCard car={car} index={index} />
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      </div>
    </section>
  );
}
