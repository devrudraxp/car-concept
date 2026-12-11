import { Link } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <main id="main-content" className="inner-page">
      <section className="empty-garage" style={{ marginTop: "140px" }}>
        <span>404 · OFF THE MAP</span>
        <h1 style={{ fontSize: "clamp(4rem,8vw,7rem)", margin: "20px 0" }}>This road ends here.</h1>
        <p>The vehicle or page you requested is not in the CAR CONCEPT collection.</p>
        <div style={{ display: "flex", justifyContent: "center", gap: "10px", flexWrap: "wrap" }}>
          <Link to="/" className="btn-outline-light"><ArrowLeft size={16} /> Return home</Link>
          <Link to="/products" className="btn-gold"><Search size={16} /> Explore cars</Link>
        </div>
      </section>
    </main>
  );
}
