import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronDown, Filter, LoaderCircle, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { transmissions } from "@/data/cars";
import { carService } from "@/services/carService";
import { formatLakh, fullName } from "@/utils/formatters";
import { CarCard } from "./CarCard";
import { useGarage } from "./GarageProvider";

const defaults = {
  brands: [],
  bodyTypes: [],
  fuels: [],
  transmission: "",
  seats: "",
  minPrice: 0,
  maxPrice: 20000000,
  minEfficiency: 0,
};

export function Catalogue({
  initialQuery = "",
  initialBrand = "",
  initialCategory = "",
  initialCollection = "",
  initialMaxPrice = 20000000,
  initialMinPrice = 0,
  initialFuel = "",
}) {
  const { cars: allCars } = useGarage();
  const [query, setQuery] = useState(initialQuery);
  const [sort, setSort] = useState("popular");
  const [filters, setFilters] = useState({
    ...defaults,
    brands: initialBrand ? [initialBrand] : [],
    bodyTypes: initialCategory ? [initialCategory] : [],
    fuels: initialFuel ? [initialFuel] : [],
    minPrice: Number.isFinite(initialMinPrice) ? Math.max(0, initialMinPrice) : 0,
    maxPrice: Number.isFinite(initialMaxPrice) ? Math.min(20000000, Math.max(100000, initialMaxPrice)) : 20000000,
  });
  const [collection, setCollection] = useState(initialCollection);
  const [filterOpen, setFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(9);
  const [apiResults, setApiResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const reduceMotion = useReducedMotion();

  const brands = useMemo(() => Array.from(new Set(allCars.map((car) => car.brand))).sort(), [allCars]);
  const bodyTypes = useMemo(() => Array.from(new Set(allCars.map((car) => car.bodyType))).sort(), [allCars]);
  const fuelTypes = useMemo(() => Array.from(new Set(allCars.map((car) => car.fuel))).sort(), [allCars]);

  useEffect(() => {
    setQuery(initialQuery);
    setCollection(initialCollection);
    setFilters((current) => ({
      ...current,
      brands: initialBrand ? [initialBrand] : [],
      bodyTypes: initialCategory ? [initialCategory] : [],
      fuels: initialFuel ? [initialFuel] : [],
      minPrice: Number.isFinite(initialMinPrice) ? Math.max(0, initialMinPrice) : 0,
      maxPrice: Number.isFinite(initialMaxPrice) ? Math.min(20000000, Math.max(100000, initialMaxPrice)) : 20000000,
    }));
  }, [initialQuery, initialBrand, initialCategory, initialCollection, initialMaxPrice, initialMinPrice, initialFuel]);

  useEffect(() => {
    setVisibleCount(9);
  }, [query, sort, filters, collection]);

  useEffect(() => {
    document.body.style.overflow = filterOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [filterOpen]);

  const electricOnly = filters.fuels.length === 1 && filters.fuels[0] === "Electric";
  const efficiencyThreshold = electricOnly ? filters.minEfficiency * 20 : filters.minEfficiency;

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const res = await carService.list({
          q: query.trim() || undefined,
          brands: filters.brands.length ? filters.brands : undefined,
          bodyTypes: filters.bodyTypes.length ? filters.bodyTypes : undefined,
          fuels: filters.fuels.length ? filters.fuels : undefined,
          transmission: filters.transmission || undefined,
          seats: filters.seats || undefined,
          minPrice: filters.minPrice > 0 ? filters.minPrice : undefined,
          maxPrice: filters.maxPrice < 20000000 ? filters.maxPrice : undefined,
          minEfficiency: efficiencyThreshold > 0 ? efficiencyThreshold : undefined,
          collection: collection || undefined,
          sort,
          limit: 100,
        });
        if (active && Array.isArray(res.items)) {
          setApiResults(res.items);
        }
      } catch {
        if (active) setApiResults(null);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [query, filters, collection, sort, efficiencyThreshold]);

  const toggleArray = (key, value) =>
    setFilters((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
    }));

  const activeCount =
    filters.brands.length +
    filters.bodyTypes.length +
    filters.fuels.length +
    Number(Boolean(filters.transmission)) +
    Number(Boolean(filters.seats)) +
    Number(filters.minPrice > 0) +
    Number(filters.maxPrice < 20000000) +
    Number(filters.minEfficiency > 0) +
    Number(Boolean(collection));

  const fallbackResults = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const filtered = allCars.filter((car) => {
      const searchable = `${fullName(car)} ${car.bodyType} ${car.fuel} ${car.transmission} ${formatLakh(car.price)} ${(car.tags || []).join(" ")}`.toLowerCase();
      const collectionMatch =
        !collection || (collection === "offers" ? car.offerCheck : (car.tags || []).includes(collection));
      const transmissionMatch =
        !filters.transmission ||
        (filters.transmission === "Manual"
          ? /MT|Manual/.test(car.transmission)
          : filters.transmission === "Automatic"
            ? /AT|Automatic|CVT|IVT|DCT|DSG|DCA|AMT/.test(car.transmission)
            : filters.transmission === "AMT"
              ? /AMT/.test(car.transmission)
              : filters.transmission === "CVT / IVT"
                ? /CVT|IVT/.test(car.transmission)
                : /DCT|DSG|DCA/.test(car.transmission));
      return (
        (!normalized || searchable.includes(normalized)) &&
        collectionMatch &&
        (!filters.brands.length || filters.brands.includes(car.brand)) &&
        (!filters.bodyTypes.length || filters.bodyTypes.includes(car.bodyType)) &&
        (!filters.fuels.length || filters.fuels.includes(car.fuel)) &&
        transmissionMatch &&
        (!filters.seats || car.seats === Number(filters.seats)) &&
        car.price >= filters.minPrice &&
        car.price <= filters.maxPrice &&
        car.efficiencyValue >= efficiencyThreshold
      );
    });
    return filtered.sort((a, b) => {
      if (sort === "price-asc") return a.price - b.price;
      if (sort === "price-desc") return b.price - a.price;
      if (sort === "newest")
        return (
          b.year - a.year ||
          (b.status === "New launch" ? 1 : 0) - (a.status === "New launch" ? 1 : 0) ||
          b.popularity - a.popularity
        );
      if (sort === "alpha") return fullName(a).localeCompare(fullName(b));
      return b.popularity - a.popularity;
    });
  }, [allCars, query, filters, collection, sort, efficiencyThreshold]);

  const results = apiResults ?? fallbackResults;

  function clearAll() {
    setFilters(defaults);
    setQuery("");
    setCollection("");
    setSort("popular");
  }

  const filterContent = (
    <>
      <div className="filter-title">
        <span>
          <SlidersHorizontal size={18} /> Refine collection
        </span>
        {activeCount > 0 && <button onClick={clearAll}>Clear all</button>}
      </div>
      <div className="filter-group">
        <h3>
          Price range <span>Indicative</span>
        </h3>
        <div className="price-filter-values">
          <span>{filters.minPrice === 0 ? "No minimum" : formatLakh(filters.minPrice)}</span>
          <span>{formatLakh(filters.maxPrice)}</span>
        </div>
        <label>
          Minimum price
          <input
            type="range"
            min="0"
            max="20000000"
            step="100000"
            value={filters.minPrice}
            onChange={(event) =>
              setFilters((current) => ({ ...current, minPrice: Math.min(Number(event.target.value), current.maxPrice) }))
            }
          />
        </label>
        <label>
          Maximum price
          <input
            type="range"
            min="100000"
            max="20000000"
            step="100000"
            value={filters.maxPrice}
            onChange={(event) =>
              setFilters((current) => ({ ...current, maxPrice: Math.max(Number(event.target.value), current.minPrice) }))
            }
          />
        </label>
      </div>
      <div className="filter-group">
        <h3>Body type</h3>
        <div className="filter-checks">
          {bodyTypes.map((type) => (
            <label key={type}>
              <input
                type="checkbox"
                checked={filters.bodyTypes.includes(type)}
                onChange={() => toggleArray("bodyTypes", type)}
              />
              <span>{type}</span>
              <small>{allCars.filter((car) => car.bodyType === type).length}</small>
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>Brand</h3>
        <div className="filter-checks brand-filter-scroll">
          {brands.map((brand) => (
            <label key={brand}>
              <input
                type="checkbox"
                checked={filters.brands.includes(brand)}
                onChange={() => toggleArray("brands", brand)}
              />
              <span>{brand}</span>
              <small>{allCars.filter((car) => car.brand === brand).length}</small>
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>Fuel &amp; powertrain</h3>
        <div className="filter-checks">
          {fuelTypes.map((fuel) => (
            <label key={fuel}>
              <input
                type="checkbox"
                checked={filters.fuels.includes(fuel)}
                onChange={() => toggleArray("fuels", fuel)}
              />
              <span>{fuel}</span>
              <small>{allCars.filter((car) => car.fuel === fuel).length}</small>
            </label>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>Transmission</h3>
        <div className="select-wrap">
          <select
            value={filters.transmission}
            onChange={(event) => setFilters((current) => ({ ...current, transmission: event.target.value }))}
          >
            <option value="">All transmissions</option>
            {transmissions.map((transmission) => (
              <option key={transmission}>{transmission}</option>
            ))}
          </select>
          <ChevronDown size={15} />
        </div>
      </div>
      <div className="filter-group">
        <h3>Seating capacity</h3>
        <div className="seat-options">
          {["", "4", "5", "7"].map((seats) => (
            <button
              key={seats || "all"}
              className={filters.seats === seats ? "active" : ""}
              onClick={() => setFilters((current) => ({ ...current, seats }))}
            >
              {seats || "All"}
              {seats && " seats"}
            </button>
          ))}
        </div>
      </div>
      <div className="filter-group">
        <h3>{electricOnly ? "Minimum claimed range" : "Minimum claimed efficiency"}</h3>
        <div className="efficiency-label">
          <strong>
            {filters.minEfficiency === 0
              ? "Any"
              : electricOnly
                ? `${filters.minEfficiency * 20} km`
                : `${filters.minEfficiency} km/l or km/kg`}
          </strong>
          <span>{electricOnly ? "EV mode" : "Mixed fuel mode"}</span>
        </div>
        <input
          type="range"
          min="0"
          max="30"
          step="5"
          value={filters.minEfficiency}
          onChange={(event) => setFilters((current) => ({ ...current, minEfficiency: Number(event.target.value) }))}
        />
        <p>
          {electricOnly
            ? "Select only Electric above for range-specific filtering."
            : "EVs exceed these distance values; select Electric only for a kilometre-range filter."}
        </p>
      </div>
    </>
  );

  return (
    <div className="catalogue-layout container-xxl">
      <div className="catalogue-toolbar">
        <label className="catalogue-search">
          <Search size={20} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by car, brand, model, category or price"
            aria-label="Search the car collection"
          />
          {query && (
            <button onClick={() => setQuery("")} aria-label="Clear search">
              <X size={16} />
            </button>
          )}
        </label>
        <button className="mobile-filter-button btn-outline-light" onClick={() => setFilterOpen(true)}>
          <Filter size={17} /> Filters {activeCount > 0 && <span>{activeCount}</span>}
        </button>
        <label className="catalogue-sort">
          <span>Sort by</span>
          <select value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="newest">Newest Models</option>
            <option value="popular">Popular Cars</option>
            <option value="alpha">Alphabetical Order</option>
          </select>
          <ChevronDown size={15} />
        </label>
      </div>
      <div className="category-pills">
        <button
          className={!filters.bodyTypes.length ? "active" : ""}
          onClick={() => setFilters((current) => ({ ...current, bodyTypes: [] }))}
        >
          All cars <span>{allCars.length}</span>
        </button>
        {bodyTypes.map((type) => (
          <button
            key={type}
            className={filters.bodyTypes.length === 1 && filters.bodyTypes[0] === type ? "active" : ""}
            onClick={() =>
              setFilters((current) => ({
                ...current,
                bodyTypes: current.bodyTypes.length === 1 && current.bodyTypes[0] === type ? [] : [type],
              }))
            }
          >
            {type} <span>{allCars.filter((car) => car.bodyType === type).length}</span>
          </button>
        ))}
      </div>
      <div className="row g-4">
        <aside className="col-xl-3 desktop-filters">
          <div className="filter-panel glass-panel">{filterContent}</div>
        </aside>
        <div className="col-xl-9">
          <div className="results-meta">
            <p>
              <strong>{results.length}</strong> {results.length === 1 ? "vehicle" : "vehicles"} found
              {collection && (
                <span>
                  {" "}
                  in <b>{collection === "offers" ? "offer watchlist" : collection}</b>
                  <button onClick={() => setCollection("")} aria-label="Clear collection">
                    <X size={13} />
                  </button>
                </span>
              )}
              {loading && <LoaderCircle className="spin ms-2" size={14} />}
            </p>
            {activeCount > 0 && (
              <button onClick={clearAll}>
                <RotateCcw size={14} /> Reset filters
              </button>
            )}
          </div>
          {results.length ? (
            <>
              <motion.div layout className="row g-4">
                <AnimatePresence mode="popLayout">
                  {results.slice(0, visibleCount).map((car, index) => (
                    <motion.div
                      layout
                      key={car.slug}
                      className="col-md-6 col-xxl-4"
                      initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: reduceMotion ? 1 : 0.95 }}
                      transition={{ duration: reduceMotion ? 0.1 : 0.25 }}
                    >
                      <CarCard car={car} index={index % 9} />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
              {visibleCount < results.length && (
                <div className="load-more">
                  <p>
                    Showing {Math.min(visibleCount, results.length)} of {results.length}
                  </p>
                  <button className="btn-outline-light" onClick={() => setVisibleCount((count) => count + 9)}>
                    Load more vehicles <ArrowRight size={16} />
                  </button>
                </div>
              )}
            </>
          ) : (
            <motion.div className="no-results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <Search size={38} strokeWidth={1.2} />
              <h2>No cars match that exact brief.</h2>
              <p>Try widening your price range, removing a powertrain filter or searching another body style.</p>
              <button className="btn-gold" onClick={clearAll}>
                Reset and show all cars
              </button>
              <Link to="/contact?type=consultation" className="text-link">
                Or request a personal shortlist <ArrowRight size={16} />
              </Link>
            </motion.div>
          )}
        </div>
      </div>
      <AnimatePresence>
        {filterOpen && (
          <motion.div className="mobile-filter-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.aside
              className="mobile-filter-panel"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
            >
              <div className="mobile-filter-head">
                <strong>Filters {activeCount > 0 && `(${activeCount})`}</strong>
                <button onClick={() => setFilterOpen(false)} aria-label="Close filters">
                  <X />
                </button>
              </div>
              <div className="mobile-filter-scroll">{filterContent}</div>
              <div className="mobile-filter-footer">
                <button className="btn-outline-light" onClick={clearAll}>
                  Clear all
                </button>
                <button className="btn-gold" onClick={() => setFilterOpen(false)}>
                  Show {results.length} cars
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
