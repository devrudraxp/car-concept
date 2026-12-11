import { AnimatePresence, motion } from "framer-motion";
import { Calculator, ChevronDown, IndianRupee, Info } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { formatINR, formatLakh, fullName } from "@/utils/formatters";
import { useGarage } from "./GarageProvider";

export function calculateEmi({ price, downPayment, rate, months }) {
  const principal = Math.max(0, price - downPayment);
  const monthlyRate = rate / 1200;
  const emi =
    monthlyRate === 0
      ? principal / months
      : (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
  const totalPayable = emi * months;
  return {
    principal,
    emi,
    totalPayable,
    totalInterest: Math.max(0, totalPayable - principal),
    ownershipCost: totalPayable + downPayment,
  };
}

export function EmiCalculator({
  initialPrice = 1200000,
  storageKey = "car-concept-emi-general",
  compact = false,
  showCarSelector = false,
}) {
  const { cars } = useGarage();
  const [selectedSlug, setSelectedSlug] = useState("");
  const [inputs, setInputs] = useState({
    price: initialPrice,
    downPayment: Math.round(initialPrice * 0.2),
    rate: 9.5,
    months: 60,
  });
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const result = useMemo(() => calculateEmi(inputs), [inputs]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
      if (saved) {
        setInputs({
          price: Math.min(20000000, Math.max(100000, Number(saved.price) || initialPrice)),
          downPayment: Math.max(0, Number(saved.downPayment) || 0),
          rate: Math.min(25, Math.max(0, Number(saved.rate) || 0)),
          months: [12, 24, 36, 48, 60, 72, 84].includes(Number(saved.months)) ? Number(saved.months) : 60,
        });
      }
    } catch {
      /* Use sensible defaults. */
    }
    setLoaded(true);
  }, [storageKey, initialPrice]);

  useEffect(() => {
    if (!loaded) return;
    const safe = { ...inputs, downPayment: Math.min(inputs.downPayment, inputs.price) };
    try {
      localStorage.setItem(storageKey, JSON.stringify(safe));
    } catch {
      /* Session-only fallback. */
    }
  }, [inputs, loaded, storageKey]);

  const update = (key, value) => {
    setInputs((current) => {
      const next = { ...current, [key]: value };
      if (key === "price") next.downPayment = Math.min(current.downPayment, value);
      if (key === "downPayment") next.downPayment = Math.min(value, current.price);
      return next;
    });
  };

  function handleSelectCar(slug) {
    setSelectedSlug(slug);
    const found = cars.find((c) => c.slug === slug);
    if (found) {
      setInputs((current) => ({
        ...current,
        price: found.price,
        downPayment: Math.round(found.price * 0.2),
      }));
    }
  }

  const downPercent = inputs.price ? Math.round((inputs.downPayment / inputs.price) * 100) : 0;
  const interestPercent = result.totalPayable ? (result.totalInterest / result.totalPayable) * 100 : 0;

  const schedule = useMemo(() => {
    let balance = result.principal;
    const monthlyRate = inputs.rate / 1200;
    return Array.from({ length: Math.ceil(inputs.months / 12) }, (_, year) => {
      const opening = balance;
      let interest = 0;
      let principalPaid = 0;
      const instalments = Math.min(12, inputs.months - year * 12);
      for (let month = 0; month < instalments; month++) {
        const monthInterest = balance * monthlyRate;
        const monthPrincipal = Math.min(balance, result.emi - monthInterest);
        interest += monthInterest;
        principalPaid += monthPrincipal;
        balance = Math.max(0, balance - monthPrincipal);
      }
      return { year: year + 1, opening, interest, principalPaid, closing: balance };
    });
  }, [inputs.months, inputs.rate, result]);

  return (
    <div className={`emi-calculator ${compact ? "compact" : ""}`}>
      <div className="row g-0">
        <div className="col-lg-7 emi-input-panel">
          <div className="emi-panel-heading">
            <span>
              <Calculator size={20} /> Loan planner
            </span>
            <small>Values save in this browser</small>
          </div>
          {showCarSelector && cars.length > 0 && (
            <div className="emi-field">
              <div className="emi-label">
                <label htmlFor={`${storageKey}-car`}>Select a car from catalogue</label>
              </div>
              <select
                id={`${storageKey}-car`}
                className="form-select dark-input"
                value={selectedSlug}
                onChange={(e) => handleSelectCar(e.target.value)}
              >
                <option value="">Custom vehicle price</option>
                {cars.map((car) => (
                  <option key={car.slug} value={car.slug}>
                    {fullName(car)} — {formatLakh(car.price)}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="emi-field">
            <div className="emi-label">
              <label htmlFor={`${storageKey}-price`}>Vehicle price</label>
              <span>
                <IndianRupee size={15} />
                <input
                  id={`${storageKey}-price`}
                  type="number"
                  min="100000"
                  max="20000000"
                  step="10000"
                  value={inputs.price}
                  onChange={(event) =>
                    update("price", Math.min(20000000, Math.max(100000, Number(event.target.value))))
                  }
                />
              </span>
            </div>
            <input
              aria-label="Vehicle price slider"
              type="range"
              min="100000"
              max="20000000"
              step="10000"
              value={inputs.price}
              onChange={(event) => update("price", Number(event.target.value))}
            />
            <div className="range-labels">
              <span>₹1 Lakh</span>
              <strong>{formatLakh(inputs.price)}</strong>
              <span>₹2 Crore</span>
            </div>
          </div>
          <div className="emi-field">
            <div className="emi-label">
              <label htmlFor={`${storageKey}-down`}>Down payment</label>
              <span>
                <IndianRupee size={15} />
                <input
                  id={`${storageKey}-down`}
                  type="number"
                  min="0"
                  max={inputs.price}
                  step="5000"
                  value={inputs.downPayment}
                  onChange={(event) => update("downPayment", Math.max(0, Number(event.target.value)))}
                />
              </span>
            </div>
            <input
              aria-label="Down payment slider"
              type="range"
              min="0"
              max={inputs.price}
              step="5000"
              value={Math.min(inputs.downPayment, inputs.price)}
              onChange={(event) => update("downPayment", Number(event.target.value))}
            />
            <div className="range-labels">
              <span>0%</span>
              <strong>{downPercent}% of vehicle price</strong>
              <span>100%</span>
            </div>
          </div>
          <div className="row g-4">
            <div className="col-sm-6">
              <div className="emi-field">
                <div className="emi-label">
                  <label htmlFor={`${storageKey}-rate`}>Interest rate</label>
                  <span className="small-input">
                    <input
                      id={`${storageKey}-rate`}
                      type="number"
                      min="0"
                      max="25"
                      step="0.1"
                      value={inputs.rate}
                      onChange={(event) => update("rate", Math.min(25, Math.max(0, Number(event.target.value))))}
                    />
                    <b>%</b>
                  </span>
                </div>
                <input
                  aria-label="Interest rate slider"
                  type="range"
                  min="0"
                  max="20"
                  step="0.1"
                  value={inputs.rate}
                  onChange={(event) => update("rate", Number(event.target.value))}
                />
                <div className="range-labels">
                  <span>0%</span>
                  <span>20% p.a.</span>
                </div>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="emi-field">
                <div className="emi-label">
                  <label htmlFor={`${storageKey}-months`}>Loan duration</label>
                  <span className="small-input">
                    <input
                      id={`${storageKey}-months`}
                      type="number"
                      min="12"
                      max="84"
                      step="12"
                      value={inputs.months}
                      onChange={(event) => update("months", Math.min(84, Math.max(12, Number(event.target.value))))}
                    />
                    <b>months</b>
                  </span>
                </div>
                <div className="tenure-options">
                  {[24, 36, 48, 60, 72, 84].map((months) => (
                    <button
                      key={months}
                      className={inputs.months === months ? "active" : ""}
                      onClick={() => update("months", months)}
                    >
                      {months / 12}y
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-5 emi-result-panel">
          <span className="eyebrow">
            <i />
            Your estimate
          </span>
          <div className="emi-monthly">
            <small>MONTHLY EMI</small>
            <motion.strong key={Math.round(result.emi)} initial={{ opacity: 0.5, y: 5 }} animate={{ opacity: 1, y: 0 }}>
              {formatINR(Math.round(result.emi))}
            </motion.strong>
            <span>for {inputs.months} months</span>
          </div>
          <div
            className="emi-donut"
            style={{
              background: `conic-gradient(#C8A45D 0 ${100 - interestPercent}%, rgba(255,255,255,.13) ${
                100 - interestPercent
              }% 100%)`,
            }}
          >
            <div>
              <strong>{Math.round(100 - interestPercent)}%</strong>
              <span>principal</span>
            </div>
          </div>
          <div className="emi-result-rows">
            <div>
              <span>Loan amount</span>
              <strong>{formatINR(Math.round(result.principal))}</strong>
            </div>
            <div>
              <span>Total interest</span>
              <strong>{formatINR(Math.round(result.totalInterest))}</strong>
            </div>
            <div>
              <span>Total loan payable</span>
              <strong>{formatINR(Math.round(result.totalPayable))}</strong>
            </div>
            <div className="total">
              <span>Overall vehicle outgo</span>
              <strong>{formatINR(Math.round(result.ownershipCost))}</strong>
            </div>
          </div>
          <p className="emi-disclaimer">
            <Info size={14} /> Estimate only. Excludes lender fees, insurance and registration unless included in your
            price input.
          </p>
        </div>
      </div>
      <button
        className="schedule-toggle"
        onClick={() => setScheduleOpen((open) => !open)}
        aria-expanded={scheduleOpen}
      >
        View yearly repayment schedule <ChevronDown className={scheduleOpen ? "rotated" : ""} size={17} />
      </button>
      <AnimatePresence initial={false}>
        {scheduleOpen && (
          <motion.div
            className="schedule-wrap"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
          >
            <div className="table-responsive">
              <table className="emi-schedule">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th>Opening balance</th>
                    <th>Principal paid</th>
                    <th>Interest paid</th>
                    <th>Closing balance</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row) => (
                    <tr key={row.year}>
                      <td>Year {row.year}</td>
                      <td>{formatINR(Math.round(row.opening))}</td>
                      <td>{formatINR(Math.round(row.principalPaid))}</td>
                      <td>{formatINR(Math.round(row.interest))}</td>
                      <td>{formatINR(Math.round(row.closing))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
