import { ArrowRight, IndianRupee } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { formatINR, formatLakh, fullName } from "@/utils/formatters";
import { useGarage } from "./GarageProvider";

export function AffordabilityPlanner() {
  const { cars } = useGarage();
  const [monthly, setMonthly] = useState(25000);
  const [downPayment, setDownPayment] = useState(300000);
  const [rate, setRate] = useState(9.5);
  const [months, setMonths] = useState(60);

  const result = useMemo(() => {
    const r = rate / 1200;
    const loan =
      r === 0
        ? monthly * months
        : (monthly * (Math.pow(1 + r, months) - 1)) / (r * Math.pow(1 + r, months));
    return {
      loan,
      vehicle: loan + downPayment,
      interest: Math.max(0, monthly * months - loan),
    };
  }, [monthly, downPayment, rate, months]);

  const matchingCars = useMemo(
    () =>
      cars
        .filter((car) => car.price <= result.vehicle)
        .sort((a, b) => b.price - a.price)
        .slice(0, 3),
    [cars, result.vehicle]
  );

  return (
    <div className="affordability-planner glass-panel">
      <div>
        <span className="eyebrow">
          <i />
          Reverse EMI planner
        </span>
        <h2>Start with a comfortable monthly amount.</h2>
        <p>
          Estimate the loan principal that a chosen EMI can support. This is a budgeting guide, not a lender
          eligibility assessment.
        </p>
        <div className="affordability-fields">
          <label>
            Comfortable monthly EMI
            <span>
              <IndianRupee size={15} />
              <input
                type="number"
                min="1000"
                step="1000"
                value={monthly}
                onChange={(event) => setMonthly(Math.max(1000, Number(event.target.value)))}
              />
            </span>
          </label>
          <label>
            Available down payment
            <span>
              <IndianRupee size={15} />
              <input
                type="number"
                min="0"
                step="10000"
                value={downPayment}
                onChange={(event) => setDownPayment(Math.max(0, Number(event.target.value)))}
              />
            </span>
          </label>
          <label>
            Interest rate (% p.a.)
            <input
              type="number"
              min="0"
              max="25"
              step="0.1"
              value={rate}
              onChange={(event) => setRate(Math.min(25, Math.max(0, Number(event.target.value))))}
            />
          </label>
          <label>
            Duration
            <select value={months} onChange={(event) => setMonths(Number(event.target.value))}>
              {[24, 36, 48, 60, 72, 84].map((value) => (
                <option value={value} key={value}>
                  {value} months
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      <div className="affordability-result">
        <small>INDICATIVE VEHICLE BUDGET</small>
        <strong>{formatLakh(Math.round(result.vehicle))}</strong>
        <div>
          <span>Supportable loan principal</span>
          <b>{formatINR(Math.round(result.loan))}</b>
        </div>
        <div>
          <span>Total estimated interest</span>
          <b>{formatINR(Math.round(result.interest))}</b>
        </div>
        {matchingCars.length > 0 && (
          <div style={{ display: "block", paddingTop: "10px" }}>
            <span style={{ display: "block", marginBottom: "6px" }}>Top matches in catalogue:</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
              {matchingCars.map((car) => (
                <Link
                  key={car.slug}
                  to={`/cars/${car.slug}`}
                  style={{
                    fontSize: "11px",
                    padding: "4px 8px",
                    border: "1px solid var(--line)",
                    borderRadius: "4px",
                    color: "var(--gold-light)",
                  }}
                >
                  {fullName(car)} ({formatLakh(car.price)})
                </Link>
              ))}
            </div>
          </div>
        )}
        <p>Registration, insurance and lender charges may reduce the vehicle price you can comfortably choose.</p>
        <Link to={`/products?maxPrice=${Math.round(result.vehicle)}`} className="btn-gold">
          Explore within this budget <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
