import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Download, GitCompareArrows, Plus, Printer, Share2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getCar } from "@/data/cars";
import { formatLakh, fullName } from "@/utils/formatters";
import { useGarage } from "./GarageProvider";

const rows = [
  { label: "Indicative ex-showroom", value: (car) => car.price, numeric: "min" },
  { label: "Availability", value: (car) => car.status },
  { label: "Body type", value: (car) => car.bodyType },
  { label: "Engine / motor", value: (car) => car.engine },
  { label: "Horsepower", value: (car) => car.power },
  { label: "Torque", value: (car) => car.torque },
  { label: "Mileage / claimed range", value: (car) => car.mileage },
  { label: "Fuel type", value: (car) => car.fuel },
  { label: "Transmission", value: (car) => car.transmission },
  { label: "Seating capacity", value: (car) => `${car.seats} seats` },
  { label: "Safety features", value: (car) => (car.safety || []).join(" · ") },
  { label: "Dimensions (L × W × H)", value: (car) => car.dimensions },
  { label: "Boot space", value: (car) => car.bootSpace },
  { label: "Model reference year", value: (car) => car.year },
];

export function CompareWorkspace() {
  const { cars, compare, toggleCompare, removeCompare, clearCompare, hydrated, notify } = useGarage();
  const [addSlug, setAddSlug] = useState("");
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [highlight, setHighlight] = useState(true);
  const selected = compare.map((slug) => getCar(slug, cars)).filter(Boolean);

  useEffect(() => {
    if (!hydrated) return;
    const shared =
      new URLSearchParams(window.location.search)
        .get("cars")
        ?.split(",")
        .filter((slug) => getCar(slug, cars))
        .slice(0, 3) ?? [];
    shared.forEach((slug) => {
      if (!compare.includes(slug) && compare.length < 3) toggleCompare(slug);
    });
    // Shared links add valid vehicles once after the local garage has hydrated.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated]);

  const visibleRows = rows.filter(
    (row) => !differencesOnly || new Set(selected.map((car) => String(row.value(car)))).size > 1
  );

  function addVehicle() {
    if (addSlug) {
      toggleCompare(addSlug);
      setAddSlug("");
    }
  }

  function exportCsv() {
    const escape = (value) => `"${String(value).replaceAll('"', '""')}"`;
    const lines = [
      ["Specification", ...selected.map(fullName)].map(escape),
      ...visibleRows.map((row) =>
        [
          row.label,
          ...selected.map((car) =>
            row.label.includes("ex-showroom") ? formatLakh(Number(row.value(car))) : row.value(car)
          ),
        ].map(escape)
      ),
    ];
    lines.push(["Pricing note", ...selected.map(() => "Illustrative estimate; verify with authorised dealer")].map(escape));
    const blob = new Blob(["\uFEFF" + lines.map((line) => line.join(",")).join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "car-concept-comparison.csv";
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Comparison exported as a CSV file.");
  }

  async function share() {
    const url = `${window.location.origin}/compare?cars=${selected.map((car) => car.slug).join(",")}`;
    try {
      if (navigator.share)
        await navigator.share({
          title: "My CAR CONCEPT comparison",
          text: `Compare ${selected.map((car) => car.model).join(", ")}`,
          url,
        });
      else {
        await navigator.clipboard.writeText(url);
        notify("Shareable comparison link copied.");
      }
    } catch (error) {
      if (error?.name !== "AbortError")
        notify("Could not share automatically. Copy the address from your browser.", "error");
    }
  }

  return (
    <section className="compare-workspace section-space pt-3">
      <div className="container-xxl">
        <div className="compare-tools glass-panel">
          <div>
            <GitCompareArrows size={20} />
            <span>{selected.length}/3 vehicles selected</span>
          </div>
          <div className="compare-add">
            <select
              value={addSlug}
              onChange={(event) => setAddSlug(event.target.value)}
              disabled={selected.length >= 3}
              aria-label="Choose a car to compare"
            >
              <option value="">{selected.length >= 3 ? "Comparison full" : "Add a vehicle…"}</option>
              {cars
                .filter((car) => !compare.includes(car.slug))
                .map((car) => (
                  <option key={car.slug} value={car.slug}>
                    {fullName(car)}
                  </option>
                ))}
            </select>
            <button className="btn-gold" onClick={addVehicle} disabled={!addSlug || selected.length >= 3}>
              <Plus size={16} /> Add
            </button>
          </div>
        </div>
        {selected.length === 0 ? (
          <div className="empty-garage">
            <GitCompareArrows size={42} strokeWidth={1.1} />
            <h2>Build your side-by-side view.</h2>
            <p>Choose a vehicle above, or start with one of these popular research comparisons.</p>
            <div className="comparison-starters">
              {[
                ["hyundai-creta", "kia-seltos"],
                ["honda-city", "hyundai-verna", "volkswagen-virtus"],
                ["mahindra-be-6", "mahindra-xev-9e", "hyundai-creta-electric"],
              ]
                .filter((group) => group.every((slug) => getCar(slug, cars)))
                .map((group) => (
                  <button key={group[0]} onClick={() => group.forEach(toggleCompare)}>
                    <span>{group.map((slug) => getCar(slug, cars).model).join(" vs ")}</span>
                    <ArrowRight size={16} />
                  </button>
                ))}
            </div>
            <Link to="/products" className="text-link">
              Browse the full collection <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          <>
            <div className="compare-options">
              <div>
                <label>
                  <input type="checkbox" checked={highlight} onChange={(event) => setHighlight(event.target.checked)} />
                  <span>
                    <Check size={13} />
                  </span>{" "}
                  Highlight differences
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={differencesOnly}
                    onChange={(event) => setDifferencesOnly(event.target.checked)}
                  />
                  <span>
                    <Check size={13} />
                  </span>{" "}
                  Differences only
                </label>
              </div>
              <div>
                <button onClick={share}>
                  <Share2 size={16} /> Share
                </button>
                <button onClick={exportCsv}>
                  <Download size={16} /> Export CSV
                </button>
                <button onClick={() => window.print()}>
                  <Printer size={16} /> Print
                </button>
                <button onClick={clearCompare}>
                  <X size={16} /> Clear
                </button>
              </div>
            </div>
            <div className="comparison-table-wrap">
              <div className="comparison-grid" style={{ "--compare-count": selected.length }}>
                <div className="comparison-label comparison-car-label">
                  <span>VEHICLES</span>
                  <small>Indicative data</small>
                </div>
                <AnimatePresence mode="popLayout">
                  {selected.map((car) => (
                    <motion.div
                      layout
                      key={car.slug}
                      className="comparison-car"
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                    >
                      <button onClick={() => removeCompare(car.slug)} aria-label={`Remove ${fullName(car)}`}>
                        <X size={16} />
                      </button>
                      <Link to={`/cars/${car.slug}`} className="comparison-image">
                        <img src={car.image} alt={`${fullName(car)} editorial view`} className="fill-img" />
                      </Link>
                      <span>{car.brand}</span>
                      <h2>{car.model}</h2>
                      <Link to={`/cars/${car.slug}`} className="text-link">
                        Full details <ArrowRight size={14} />
                      </Link>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {visibleRows.map((row) => {
                  const values = selected.map((car) => row.value(car));
                  const different = new Set(values.map(String)).size > 1;
                  const numericValues = values.map(Number);
                  const best = row.numeric
                    ? row.numeric === "min"
                      ? Math.min(...numericValues)
                      : Math.max(...numericValues)
                    : null;
                  return (
                    <div className="comparison-row" key={row.label} style={{ display: "contents" }}>
                      <div className={`comparison-label ${different && highlight ? "different" : ""}`}>
                        {row.label}
                        {different && highlight && <span>Different</span>}
                      </div>
                      {selected.map((car, index) => (
                        <div
                          key={car.slug}
                          className={`comparison-value ${different && highlight ? "different" : ""} ${
                            best !== null && numericValues[index] === best && selected.length > 1 ? "best" : ""
                          }`}
                        >
                          {row.label.includes("ex-showroom") ? (
                            <>
                              <strong>{formatLakh(Number(values[index]))}</strong>
                              <small>Illustrative estimate</small>
                              {best === values[index] && selected.length > 1 && <em>Lowest in comparison</em>}
                            </>
                          ) : (
                            String(values[index])
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
            <p className="comparison-disclaimer">
              Prices and specifications are indicative and variant-dependent. “Different” identifies unequal text or
              values; it does not imply that one vehicle is universally better. Verify official brochures and quotations
              before purchase.
            </p>
          </>
        )}
      </div>
    </section>
  );
}
