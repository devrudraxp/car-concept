import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, CircleAlert, X } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { fallbackCars } from "@/data/cars";
import { carService } from "@/services/carService";
import { garageService } from "@/services/garageService";

const GarageContext = createContext(null);
const STORAGE_KEY = "car-concept-garage-v1";

function readLocalGarage() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    const validList = (input, max) =>
      Array.isArray(input) ? input.filter((item) => typeof item === "string").slice(0, max) : [];
    return {
      wishlist: validList(value.wishlist, 100),
      compare: validList(value.compare, 3),
      recentlyViewed: validList(value.recentlyViewed, 6),
    };
  } catch {
    return { wishlist: [], compare: [], recentlyViewed: [] };
  }
}

export function GarageProvider({ children }) {
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [compare, setCompare] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [cars, setCars] = useState(fallbackCars);
  const [carsLoadedFromApi, setCarsLoadedFromApi] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const refreshCars = useCallback(async () => {
    try {
      const res = await carService.list({ limit: 100 });
      if (Array.isArray(res.items) && res.items.length > 0) {
        // API supplies catalogue scalars (price, specs, status). The curated
        // frontend gallery (5–6 verified photos per car, front view first) is
        // authoritative for imagery, so it always wins where a slug matches —
        // this also keeps engine/mechanical shots out of every gallery.
        const fallbackBySlug = new Map(fallbackCars.map((car) => [car.slug, car]));
        setCars(
          res.items.map((item) => {
            const fallback = fallbackBySlug.get(item.slug);
            if (!fallback) return item;
            return {
              ...item,
              image: fallback.image,
              gallery: fallback.gallery,
              galleryLabels: fallback.galleryLabels,
              galleryCredits: fallback.galleryCredits,
              imageCredit: fallback.imageCredit,
              color: fallback.color ?? item.color,
            };
          })
        );
        setCarsLoadedFromApi(true);
      }
    } catch {
      // Keep fallback catalogue when backend/DB is offline.
    }
  }, []);

  const syncGarageFromServer = useCallback(async () => {
    try {
      const [w, c, r] = await Promise.all([
        garageService.getWishlist(),
        garageService.getCompare(),
        garageService.getRecentlyViewed(),
      ]);
      if (Array.isArray(w.slugs)) setWishlist(w.slugs);
      if (Array.isArray(c.slugs)) setCompare(c.slugs.slice(0, 3));
      if (Array.isArray(r.slugs)) setRecentlyViewed(r.slugs.slice(0, 6));
    } catch {
      // Fall back to localStorage values already loaded.
    }
  }, []);

  useEffect(() => {
    const saved = readLocalGarage();
    setWishlist(saved.wishlist);
    setCompare(saved.compare);
    setRecentlyViewed(saved.recentlyViewed);
    setHydrated(true);
    refreshCars();
  }, [refreshCars]);

  useEffect(() => {
    if (!hydrated) return;
    syncGarageFromServer();
  }, [hydrated, user?.id, syncGarageFromServer]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ wishlist, compare, recentlyViewed }));
    } catch {
      // Session-only fallback when storage is unavailable.
    }
  }, [wishlist, compare, recentlyViewed, hydrated]);

  const notify = useCallback((message, tone = "success") => {
    const id = ++toastId.current;
    setToasts((current) => [...current.slice(-2), { id, message, tone }]);
    window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4200);
  }, []);

  const toggleWishlist = useCallback(
    async (slug) => {
      const isSaved = wishlist.includes(slug);
      setWishlist((current) => (isSaved ? current.filter((item) => item !== slug) : [...current, slug]));
      notify(isSaved ? "Removed from your wishlist." : "Saved to your wishlist.", isSaved ? "info" : "success");
      try {
        const res = isSaved ? await garageService.removeWishlist(slug) : await garageService.addWishlist(slug);
        if (Array.isArray(res.slugs)) setWishlist(res.slugs);
      } catch {
        // Local garage persists if backend is unreachable.
      }
    },
    [wishlist, notify]
  );

  const toggleCompare = useCallback(
    async (slug) => {
      if (compare.includes(slug)) {
        setCompare((current) => current.filter((item) => item !== slug));
        notify("Removed from comparison.", "info");
        try {
          const res = await garageService.removeCompare(slug);
          if (Array.isArray(res.slugs)) setCompare(res.slugs);
        } catch {
          // Offline fallback.
        }
        return;
      }

      if (compare.length >= 3) {
        notify("Comparison is full. Remove one of the three vehicles first.", "error");
        return;
      }

      const nextCount = compare.length + 1;
      setCompare((current) => [...current, slug]);
      notify(nextCount === 3 ? "Three vehicles ready to compare." : "Added to comparison.");
      try {
        const res = await garageService.addCompare(slug);
        if (Array.isArray(res.slugs)) setCompare(res.slugs);
      } catch {
        // Offline fallback.
      }
    },
    [compare, notify]
  );

  const removeCompare = useCallback(async (slug) => {
    setCompare((current) => current.filter((item) => item !== slug));
    try {
      const res = await garageService.removeCompare(slug);
      if (Array.isArray(res.slugs)) setCompare(res.slugs);
    } catch {
      // Offline fallback.
    }
  }, []);

  const clearCompare = useCallback(async () => {
    setCompare([]);
    try {
      await garageService.clearCompare();
    } catch {
      // Offline fallback.
    }
  }, []);

  const addRecentlyViewed = useCallback(async (slug) => {
    setRecentlyViewed((current) => [slug, ...current.filter((item) => item !== slug)].slice(0, 6));
    try {
      const res = await garageService.addRecentlyViewed(slug);
      if (Array.isArray(res.slugs)) setRecentlyViewed(res.slugs.slice(0, 6));
    } catch {
      // Offline fallback.
    }
  }, []);

  const clearRecentlyViewed = useCallback(async () => {
    setRecentlyViewed([]);
    try {
      await garageService.clearRecentlyViewed();
    } catch {
      // Offline fallback.
    }
  }, []);

  const value = useMemo(
    () => ({
      cars,
      carsLoadedFromApi,
      refreshCars,
      wishlist,
      compare,
      recentlyViewed,
      hydrated,
      toggleWishlist,
      toggleCompare,
      removeCompare,
      clearCompare,
      addRecentlyViewed,
      clearRecentlyViewed,
      notify,
    }),
    [
      cars,
      carsLoadedFromApi,
      refreshCars,
      wishlist,
      compare,
      recentlyViewed,
      hydrated,
      toggleWishlist,
      toggleCompare,
      removeCompare,
      clearCompare,
      addRecentlyViewed,
      clearRecentlyViewed,
      notify,
    ]
  );

  return (
    <GarageContext.Provider value={value}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              className={`app-toast ${toast.tone}`}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              role={toast.tone === "error" ? "alert" : "status"}
            >
              {toast.tone === "error" ? <CircleAlert size={19} /> : <CheckCircle2 size={19} />}
              <span>{toast.message}</span>
              <button
                aria-label="Dismiss notification"
                onClick={() => setToasts((current) => current.filter((item) => item.id !== toast.id))}
              >
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </GarageContext.Provider>
  );
}

export function useGarage() {
  const context = useContext(GarageContext);
  if (!context) throw new Error("useGarage must be used inside GarageProvider");
  return context;
}
