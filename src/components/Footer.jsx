import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "./BrandMark";
import { useGarage } from "./GarageProvider";
import { Newsletter } from "./Newsletter";

export function Footer() {
  const { cars } = useGarage();
  const availableBrands = useMemo(() => Array.from(new Set(cars.map((c) => c.brand))), [cars]);

  return (
    <footer className="site-footer">
      <div className="container-xxl">
        <div className="footer-top row g-5">
          <div className="col-lg-4">
            <BrandMark />
            <p className="footer-intro">
              A considered Indian automobile marketplace for discovering, comparing and planning your next car—with
              clarity at every turn.
            </p>
            <div className="footer-contact-actions">
              <Link to="/contact">
                <Mail size={17} /> Enquiry desk <ArrowUpRight size={15} />
              </Link>
              <Link to="/contact#whatsapp">
                <MessageCircle size={17} /> WhatsApp hand-off <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          <div className="col-6 col-lg-2">
            <h3>Navigate</h3>
            <ul>
              <li>
                <Link to="/products">All cars</Link>
              </li>
              <li>
                <Link to="/compare">Compare cars</Link>
              </li>
              <li>
                <Link to="/emi-calculator">EMI calculator</Link>
              </li>
              <li>
                <Link to="/services">Ownership services</Link>
              </li>
              <li>
                <Link to="/about">Our story</Link>
              </li>
              <li>
                <Link to="/faqs">FAQs</Link>
              </li>
            </ul>
          </div>
          <div className="col-6 col-lg-2">
            <h3>Popular brands</h3>
            <ul>
              {["Tata Motors", "Mahindra", "Maruti Suzuki", "Hyundai", "Kia", "Toyota"]
                .filter((brand) => availableBrands.includes(brand))
                .map((brand) => (
                  <li key={brand}>
                    <Link to={`/products?brand=${encodeURIComponent(brand)}`}>{brand}</Link>
                  </li>
                ))}
            </ul>
          </div>
          <div className="col-lg-4">
            <h3>The weekend edit</h3>
            <p className="footer-newsletter-copy">One useful automotive read, delivered occasionally.</p>
            <Newsletter compact />
          </div>
        </div>
        <div className="footer-disclaimer">
          Vehicle prices and specifications are indicative editorial estimates, not live dealer quotations. Confirm
          current details with authorised manufacturers and dealers. Photography may show different trims or
          representative vehicles.
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} CAR CONCEPT. Built for Indian roads.</span>
          <span>Batch 2 · Pair Project · Mentor: Vidhi Patel · Team size: 2</span>
          <div>
            <Link to="/privacy">Privacy</Link>
            <Link to="/journal">Journal</Link>
            <Link to="/login">Account</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
