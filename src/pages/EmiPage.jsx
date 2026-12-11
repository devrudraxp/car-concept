import { AffordabilityPlanner } from "@/components/AffordabilityPlanner";
import { EmiCalculator } from "@/components/EmiCalculator";
import { SectionHeading } from "@/components/Reveal";
import { TiltCard } from "@/components/GlassCard";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function EmiPage() {
  useDocumentTitle("Car EMI Calculator India", "Calculate car-loan EMI, total interest, total payable and yearly amortisation in INR. Reverse-plan a vehicle budget from a comfortable monthly EMI.");
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero emi-page-hero"><div className="container-xxl"><span className="eyebrow"><i />Finance, without the fog</span><h1>Know the EMI.<br /><em>Understand the whole cost.</em></h1><p>A proper reducing-balance calculation with total interest, complete repayment and a year-by-year balance schedule.</p></div></section>
      <section className="section-space pt-4"><div className="container-xxl"><EmiCalculator /></div></section>
      <section className="section-space pt-0"><div className="container-xxl"><AffordabilityPlanner /></div></section>
      <section className="section-space finance-guide"><div className="container-xxl"><SectionHeading eyebrow="Before you sign" title="Three numbers deserve equal attention." /><div className="row g-4">{[{ n: "01", t: "The financed principal", c: "A larger down payment reduces both the EMI and the interest-bearing balance. Check how it affects your emergency savings before committing cash." }, { n: "02", t: "The annual percentage cost", c: "Ask the lender for the complete rate and fee structure. Processing fees and other charges are not included in this calculator unless you model them separately." }, { n: "03", t: "The total payable", c: "A longer tenure can reduce the monthly instalment while increasing overall interest. Compare the total loan payable—not only the EMI banner." }].map((item, index) => <div className="col-md-4" key={item.n}><TiltCard index={index} className="finance-guide-card"><span>{item.n}</span><h3>{item.t}</h3><p>{item.c}</p></TiltCard></div>)}</div></div></section>
    </main>
  );
}
