import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, RotateCcw, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useGarage } from "./GarageProvider";
import { formatLakh, fullName } from "@/utils/formatters";

const BUDGETS = [
  { id: "under8", label: "Under ₹8 Lakh", hint: "City-friendly value", min: 0, max: 800000 },
  { id: "8to12", label: "₹8 – 12 Lakh", hint: "The sweet spot", min: 800000, max: 1200000 },
  { id: "12to20", label: "₹12 – 20 Lakh", hint: "Premium family picks", min: 1200000, max: 2000000 },
  { id: "above20", label: "₹20 Lakh+", hint: "Flagship & luxury", min: 2000000, max: 20000000 },
];
const BODIES = [
  { id: "SUV", label: "SUV", hint: "High stance, family ready" },
  { id: "Sedan", label: "Sedan", hint: "Comfortable highway cruiser" },
  { id: "Hatchback", label: "Hatchback", hint: "Compact city companion" },
  { id: "MPV", label: "MPV / 7-Seater", hint: "Room for everyone" },
];
const FUELS = [
  { id: "Petrol", label: "Petrol", hint: "Simple & widespread" },
  { id: "Diesel", label: "Diesel", hint: "Torquey long-distance" },
  { id: "Electric", label: "Electric", hint: "Silent, zero tailpipe" },
  { id: "Hybrid", label: "Hybrid", hint: "Petrol + electric assist" },
  { id: "CNG", label: "CNG", hint: "Lowest running cost" },
];

const STEPS = [
  { key: "budget", eyebrow: "Step 1 of 3 · Budget", title: "What price range feels right?", options: BUDGETS },
  { key: "body", eyebrow: "Step 2 of 3 · Body style", title: "Which shape fits your life?", options: BODIES },
  { key: "fuel", eyebrow: "Step 3 of 3 · Fuel", title: "How do you want to drive?", options: FUELS },
];

/**
 * ChooserFlow — a clearer way to choose: 3 taps (budget → body → fuel)
 * with a live match count, then one tap into the filtered catalogue.
 */
export function ChooserFlow() {
  const { cars } = useGarage();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [budget, setBudget] = useState(null);
  const [body, setBody] = useState(null);
  const [fuel, setFuel] = useState(null);

  const budgetOpt = BUDGETS.find((b) => b.id === budget);
  const matches = useMemo(
    () =>
      cars.filter(
        (car) =>
          (!budgetOpt || (car.price >= budgetOpt.min && car.price <= budgetOpt.max)) &&
          (!body || car.bodyType === body) &&
          (!fuel || car.fuel === fuel)
      ),
    [cars, budgetOpt, body, fuel]
  );

  const params = new URLSearchParams();
  if (body) params.set("category", body);
  if (fuel) params.set("fuel", fuel);
  if (budgetOpt?.max && budgetOpt.max < 20000000) params.set("maxPrice", String(budgetOpt.max));
  if (budgetOpt?.min) params.set("minPrice", String(budgetOpt.min));
  const href = `/products${params.toString() ? `?${params.toString()}` : ""}`;

  const selections = [budget, body, fuel];
  const setters = [setBudget, setBody, setFuel];
  const current = STEPS[step];
  const done = step >= STEPS.length;

  function pick(value) {
    setters[step](value);
    setDirection(1);
    window.setTimeout(() => setStep((s) => Math.min(s + 1, STEPS.length)), reduceMotion ? 60 : 260);
  }
  function back() { setDirection(-1); setStep((s) => Math.max(0, s - 1)); }
  function reset() { setBudget(null); setBody(null); setFuel(null); setDirection(-1); setStep(0); }

  const slide = {
    initial: { opacity: 0, x: reduceMotion ? 0 : direction * 42 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: reduceMotion ? 0 : direction * -42 },
  };

  return (
    <section className="section-space chooser-section" id="choose">
      <div className="container-xxl">
        <div className="glass-panel chooser-shell">
          <div className="chooser-head">
            <div>
              <span className="eyebrow"><i />A clearer way to choose</span>
              <h2>Three taps. <em>Your shortlist.</em></h2>
              <p>No endless filters first — tell us budget, body style and fuel in any order you like. We narrow {cars.length} cars down live, then open the exact catalogue.</p>
            </div>
            <div className="chooser-progress" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s.key} className={`chooser-dot ${i < step || (done && i === 2) ? "done" : ""} ${i === step && !done ? "active" : ""}`} />
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" custom={direction}>
            {!done ? (
              <motion.div key={step} {...slide} transition={{ duration: reduceMotion ? 0.12 : 0.38, ease: [0.22, 1, 0.36, 1] }}>
                <p className="chooser-eyebrow">{current.eyebrow}</p>
                <h3 className="chooser-title">{current.title}</h3>
                <div className="chooser-options" role="group" aria-label={current.title}>
                  {current.options.map((opt, i) => {
                    const selected = selections[step] === opt.id;
                    return (
                      <motion.button
                        key={opt.id}
                        type="button"
                        className={`chooser-tile ${selected ? "selected" : ""}`}
                        onClick={() => pick(opt.id)}
                        initial={{ opacity: 0, y: reduceMotion ? 0 : 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: reduceMotion ? 0 : i * 0.06, duration: 0.35 }}
                        whileTap={{ scale: 0.97 }}
                        aria-pressed={selected}
                      >
                        <strong>{opt.label}</strong>
                        <span>{opt.hint}</span>
                        {selected && (
                          <motion.span className="chooser-check" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 22 }}>
                            <Check size={15} />
                          </motion.span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
                <div className="chooser-foot">
                  {step > 0 ? (
                    <button type="button" className="btn-outline-light chooser-nav" onClick={back}><ArrowLeft size={16} /> Back</button>
                  ) : <span />}
                  <button type="button" className="text-link" onClick={() => { setDirection(1); setStep(step + 1); }}>Skip this step <ArrowRight size={15} /></button>
                </div>
              </motion.div>
            ) : (
              <motion.div key="done" {...slide} transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }} className="chooser-done">
                <Sparkles size={26} className="chooser-spark" />
                <h3 className="chooser-title">{matches.length} car{matches.length === 1 ? "" : "s"} match your choices</h3>
                <p className="chooser-summary">
                  {[budgetOpt?.label, body, fuel].filter(Boolean).length ? [budgetOpt?.label, body, fuel].filter(Boolean).join(" · ") : "No preferences set — showing the full collection"}
                  {matches[0] ? <> · e.g. <strong>{fullName(matches[0])}</strong> ({formatLakh(matches[0].price)})</> : null}
                </p>
                <div className="chooser-actions">
                  <Link to={href} className="btn-gold btn-large">See matching cars <ArrowRight size={18} /></Link>
                  <button type="button" className="btn-outline-light" onClick={reset}><RotateCcw size={16} /> Start again</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {!done && (
            <p className="chooser-live" aria-live="polite">
              <strong>{matches.length}</strong> of {cars.length} cars fit so far
              {selectionsFilterLabel(budgetOpt, body, fuel)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function selectionsFilterLabel(budgetOpt, body, fuel) {
  const parts = [budgetOpt?.label, body, fuel].filter(Boolean);
  return parts.length ? ` — ${parts.join(", ")}` : "";
}
