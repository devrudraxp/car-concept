import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, GitCompareArrows, X } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { getCar } from "@/data/cars";
import { useGarage } from "./GarageProvider";

export function CompareTray() {
  const { cars, compare, removeCompare } = useGarage();
  const { pathname } = useLocation();
  const selected = compare.map((slug) => getCar(slug, cars)).filter(Boolean);

  if (pathname === "/compare") return null;

  return (
    <AnimatePresence>
      {selected.length > 0 && (
        <motion.aside
          className="compare-tray"
          initial={{ opacity: 0, y: 80 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 80 }}
          transition={{ type: "spring", stiffness: 300, damping: 28 }}
          aria-label="Comparison shortlist"
        >
          <div className="compare-tray-label">
            <GitCompareArrows size={18} />
            <span>Your comparison</span>
            <small>{selected.length}/3</small>
          </div>
          <div className="compare-tray-cars">
            {selected.map((car) => (
              <div className="tray-car" key={car.slug}>
                <span>
                  <img src={car.image} alt="" className="fill-img" />
                </span>
                <strong>{car.model}</strong>
                <button onClick={() => removeCompare(car.slug)} aria-label={`Remove ${car.model} from comparison`}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
          <Link to="/compare" className="btn-gold">
            Compare now <ArrowRight size={16} />
          </Link>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
