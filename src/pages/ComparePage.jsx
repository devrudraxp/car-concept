import { CompareWorkspace } from "@/components/CompareWorkspace";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function ComparePage() {
  useDocumentTitle("Compare Cars Side by Side", "Compare up to three Indian cars by INR price, engine, power, mileage, fuel, transmission, seating, safety and dimensions. Export your comparison as CSV.");
  return (
    <main id="main-content" className="inner-page">
      <section className="simple-page-hero compare-hero"><div className="container-xxl"><span className="eyebrow"><i />The decision studio</span><h1>Every difference.<br /><em>One clear view.</em></h1><p>Place up to three vehicles side by side. Highlight differences, export the facts and take a better brief to your test drive.</p></div></section>
      <CompareWorkspace />
    </main>
  );
}
