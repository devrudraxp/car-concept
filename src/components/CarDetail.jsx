import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Fuel,
  Gauge,
  GitCompareArrows,
  Heart,
  IndianRupee,
  MessageCircle,
  Settings2,
  Share2,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FALLBACK_CAR_IMAGE } from "@/data/cars";
import { formatLakh, fullName } from "@/utils/formatters";
import { scrollToId } from "@/utils/scrollNavigation";
import { CarCard } from "./CarCard";
import { EmiCalculator } from "./EmiCalculator";
import { EnquiryForm, whatsappUrl } from "./EnquiryForm";
import { useGarage } from "./GarageProvider";
import { RecentlyViewed } from "./RecentlyViewed";
import { Reveal, SectionHeading } from "./Reveal";

function galleryLabelFor(url) {
  try {
    const s = decodeURIComponent(url).toLowerCase();
    if (/interior|dashboard|cockpit/.test(s)) return "Interior & dashboard";
    if (/engine|engineroom|motorraum/.test(s)) return "Engine bay";
    if (/rear/.test(s)) return "Rear view";
  } catch {
    // fall through to Exterior
  }
  return "Exterior";
}

export function CarDetail({ car, similar }) {
  const { wishlist, compare, toggleWishlist, toggleCompare, addRecentlyViewed, notify } = useGarage();
  const [activeImage, setActiveImage] = useState(0);
  const reduceMotion = useReducedMotion();
  const gallery = Array.isArray(car.gallery) && car.gallery.length > 0 ? car.gallery : [car.image];
  const labelFor = (index) => car.galleryLabels?.[index] || galleryLabelFor(gallery[index] || "");
  const activeLabel = labelFor(activeImage);
  const activeCredit =
    activeImage === 0 ? car.imageCredit : car.galleryCredits?.[activeImage - 1] || car.imageCredit;
  const saved = wishlist.includes(car.slug);
  const compared = compare.includes(car.slug);

  useEffect(() => {
    setActiveImage(0);
    addRecentlyViewed(car.slug);
  }, [car.slug, addRecentlyViewed]);

  async function shareCar() {
    const data = {
      title: `${fullName(car)} | CAR CONCEPT`,
      text: `Explore the ${fullName(car)} with indicative INR pricing and specifications.`,
      url: window.location.href,
    };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        notify("Vehicle link copied.");
      }
    } catch (error) {
      if (error?.name !== "AbortError") notify("Sharing is unavailable in this browser.", "error");
    }
  }

  const specs = [
    {
      icon: Gauge,
      label: car.fuel === "Electric" ? "Claimed range" : "Claimed efficiency",
      value: String(car.mileage || "").replace("Up to ", ""),
    },
    { icon: Settings2, label: "Power", value: car.power },
    { icon: Fuel, label: "Powertrain", value: car.fuel },
    { icon: Users, label: "Seating", value: `${car.seats} occupants` },
  ];

  return (
    <>
      <section className="vehicle-detail-hero">
        <div className="container-xxl">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={13} />
            <Link to="/products">Cars</Link>
            <ChevronRight size={13} />
            <Link to={`/products?brand=${encodeURIComponent(car.brand)}`}>{car.brand}</Link>
            <ChevronRight size={13} />
            <span>{car.model}</span>
          </nav>
          <div className="row g-5 align-items-center">
            <div className="col-lg-7">
              <div className="vehicle-gallery">
                <div className="vehicle-main-image">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeImage}
                      initial={{ opacity: 0, scale: reduceMotion ? 1 : 1.035 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0.1 : 0.4 }}
                      className="vehicle-image-motion"
                    >
                      <img
                        src={gallery[activeImage]}
                        alt={`${fullName(car)} — ${activeLabel} photo (${activeImage + 1} of ${gallery.length})`}
                        className="fill-img"
                        onError={(event) => {
                          if (!event.currentTarget.dataset.fallback) {
                            event.currentTarget.dataset.fallback = "1";
                            event.currentTarget.src = FALLBACK_CAR_IMAGE;
                          }
                        }}
                      />
                    </motion.div>
                  </AnimatePresence>
                  <span className="gallery-status">{car.status}</span>
                  <span className="gallery-count">
                    {String(activeImage + 1).padStart(2, "0")} / {String(gallery.length).padStart(2, "0")}
                  </span>
                  {gallery.length > 1 && (
                    <div className="gallery-arrows">
                      <button
                        onClick={() => setActiveImage((current) => (current - 1 + gallery.length) % gallery.length)}
                        aria-label="Previous image"
                      >
                        <ArrowLeft />
                      </button>
                      <button
                        onClick={() => setActiveImage((current) => (current + 1) % gallery.length)}
                        aria-label="Next image"
                      >
                        <ArrowRight />
                      </button>
                    </div>
                  )}
                </div>
                {gallery.length > 1 && (
                  <div className="gallery-thumbnails">
                    {gallery.map((image, index) => (
                      <button
                        key={image}
                        className={index === activeImage ? "active" : ""}
                        onClick={() => setActiveImage(index)}
                        aria-label={`Show ${labelFor(index)} photo ${index + 1} of ${gallery.length}`}
                      >
                        <img
                          src={image}
                          alt=""
                          className="fill-img"
                          onError={(event) => {
                            if (!event.currentTarget.dataset.fallback) {
                              event.currentTarget.dataset.fallback = "1";
                              event.currentTarget.src = FALLBACK_CAR_IMAGE;
                            }
                          }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {(activeCredit || gallery.length > 1) && (
                <p style={{ fontSize: "0.82rem", opacity: 0.75, marginTop: "0.6rem", wordBreak: "break-word" }}>
                  <strong>{activeLabel}</strong>
                  {activeCredit ? ` — ${activeCredit}` : ""}
                </p>
              )}
            </div>
            <div className="col-lg-5">
              <motion.div
                className="vehicle-summary"
                initial={{ opacity: 0, x: reduceMotion ? 0 : 30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: reduceMotion ? 0.1 : 0.65 }}
              >
                <div className="vehicle-summary-top">
                  <span className="eyebrow">
                    <i />
                    {car.bodyType} · {car.year} edit
                  </span>
                  <button onClick={shareCar} aria-label={`Share ${fullName(car)}`}>
                    <Share2 size={18} />
                  </button>
                </div>
                <span className="vehicle-brand">{car.brand}{car.color ? ` · ${car.color}` : ""}</span>
                <h1>{car.model}</h1>
                <p>{car.description}</p>
                <div className="vehicle-price">
                  <small>{car.status === "Upcoming" ? "ESTIMATED LAUNCH PRICE" : "INDICATIVE EX-SHOWROOM PRICE"}</small>
                  <strong>{formatLakh(car.price)}</strong>
                  <span>
                    {formatLakh(Math.round(car.price * 1.12))}–{formatLakh(Math.round(car.price * 1.2))} illustrative
                    on-road planning range*
                  </span>
                </div>
                <p className="price-caveat">
                  *A simple 12–20% planning buffer, not a dealer quote. Actual tax, insurance and registration vary by
                  state and variant.
                </p>
                <div className="vehicle-primary-actions">
                  <a
                    href="#enquiry"
                    className="btn-gold"
                    onClick={(event) => {
                      event.preventDefault();
                      if (scrollToId("enquiry")) window.history.replaceState(null, "", "#enquiry");
                    }}
                  >
                    Enquire about this car <ArrowRight size={17} />
                  </a>
                  <button
                    className={`btn-save-detail ${saved ? "active" : ""}`}
                    onClick={() => toggleWishlist(car.slug)}
                    aria-pressed={saved}
                  >
                    <Heart size={19} fill={saved ? "currentColor" : "none"} />
                    <span>{saved ? "Saved" : "Save"}</span>
                  </button>
                </div>
                <button
                  className={`btn-compare-detail ${compared ? "active" : ""}`}
                  onClick={() => toggleCompare(car.slug)}
                >
                  {compared ? <Check size={17} /> : <GitCompareArrows size={17} />}
                  {compared ? "Added to comparison" : "Add to side-by-side comparison"}
                  <ArrowRight size={15} />
                </button>
                {car.offerCheck && (
                  <a
                    className="offer-check-link"
                    href="#enquiry"
                    onClick={(event) => {
                      event.preventDefault();
                      if (scrollToId("enquiry")) window.history.replaceState(null, "", "#enquiry");
                    }}
                  >
                    <IndianRupee size={15} /> Request a current, itemised dealer offer
                  </a>
                )}
              </motion.div>
            </div>
          </div>
          <div className="vehicle-quick-specs">
            {specs.map(({ icon: Icon, label, value }, index) => (
              <Reveal key={label} delay={index * 0.06} className="quick-spec">
                <Icon size={22} />
                <div>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <nav className="vehicle-anchor-nav" aria-label="Vehicle page sections">
        <div className="container-xxl">
          {[
            ["overview", "Overview"],
            ["specifications", "Specifications"],
            ["safety", "Safety"],
            ["emi", "EMI calculator"],
            ["enquiry", "Enquiry"],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              onClick={(event) => {
                event.preventDefault();
                if (scrollToId(id)) window.history.replaceState(null, "", `#${id}`);
              }}
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      <section className="section-space vehicle-overview" id="overview">
        <div className="container-xxl">
          <div className="row g-5">
            <div className="col-lg-5">
              <SectionHeading eyebrow="The CAR CONCEPT view" title="Designed around the drive." copy={car.description} />
            </div>
            <div className="col-lg-7">
              <div className="highlight-list">
                {(car.highlights || []).map((highlight, index) => (
                  <Reveal key={highlight} delay={index * 0.07} className="highlight-item">
                    <span>0{index + 1}</span>
                    <h3>{highlight}</h3>
                    <Check size={19} />
                  </Reveal>
                ))}
              </div>
              <p className="variant-note">
                Features vary by variant and model year. Confirm the exact equipment list in the manufacturer’s current
                brochure.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space specification-section" id="specifications">
        <div className="container-xxl">
          <SectionHeading
            eyebrow="Under the surface"
            title="Specifications, without the fine-print fog."
            copy="A single consistent view for research and comparison. Upcoming-car entries remain explicitly marked as awaiting official confirmation."
          />
          <div className="row g-4 mt-2">
            <div className="col-lg-7">
              <div className="spec-table">
                {[
                  ["Engine / motor", car.engine],
                  ["Maximum power", car.power],
                  ["Maximum torque", car.torque],
                  ["Fuel type", car.fuel],
                  ["Transmission", car.transmission],
                  ["Mileage / claimed range", car.mileage],
                  ["Seating capacity", `${car.seats} occupants`],
                  ["Dimensions (L × W × H)", car.dimensions],
                  ["Boot space", car.bootSpace],
                ].map(([label, value]) => (
                  <div key={label}>
                    <span>{label}</span>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-5" id="safety">
              <div className="safety-panel glass-panel">
                <ShieldCheck size={31} strokeWidth={1.4} />
                <span className="eyebrow">
                  <i />
                  Safety &amp; assurance
                </span>
                <h2>Protection, listed clearly.</h2>
                <ul>
                  {(car.safety || []).map((feature) => (
                    <li key={feature}>
                      <Check size={16} />
                      {feature}
                    </li>
                  ))}
                </ul>
                <p>Equipment can be variant-specific. CAR CONCEPT does not assign an unverified crash-test score.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-space vehicle-emi" id="emi">
        <div className="container-xxl">
          <SectionHeading
            eyebrow="Finance planning"
            title={`Make the ${car.model} fit your monthly plan.`}
            copy="Adjust the vehicle price, down payment, interest and tenure. Your scenario is stored separately for this vehicle."
          />
          <EmiCalculator initialPrice={car.price} storageKey={`car-concept-emi-${car.slug}`} />
        </div>
      </section>

      <section className="section-space vehicle-enquiry" id="enquiry">
        <div className="container-xxl">
          <div className="row g-5 align-items-start">
            <div className="col-lg-5">
              <SectionHeading
                eyebrow="Take the next step"
                title="A better enquiry starts with the right car."
                copy="Ask about variants, current prices, test-drive questions or financing. Your request is sent to the CAR CONCEPT database-backed enquiry desk."
              />
              <div className="vehicle-enquiry-points">
                <span>
                  <Check size={16} /> Vehicle-specific reference
                </span>
                <span>
                  <Check size={16} /> Honest submission status
                </span>
                <span>
                  <Check size={16} /> Optional WhatsApp hand-off
                </span>
              </div>
              <a
                className="btn-whatsapp"
                href={whatsappUrl(
                  `Hello CAR CONCEPT, I would like to discuss the ${fullName(car)}. Please share guidance on variants and current pricing.`
                )}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} /> Draft a WhatsApp enquiry <ArrowRight size={16} />
              </a>
            </div>
            <div className="col-lg-7">
              <EnquiryForm defaultCar={car.slug} compact title={`Enquire about the ${car.model}.`} />
            </div>
          </div>
        </div>
      </section>

      <section className="section-space similar-section">
        <div className="container-xxl">
          <div className="section-title-action">
            <SectionHeading
              eyebrow="Similar car recommendations"
              title="Keep the good options close."
              copy="Ranked by shared body style, powertrain, price proximity and brand—not random suggestions."
            />
            <Link to="/compare" className="text-link">
              Open comparison <ArrowRight size={16} />
            </Link>
          </div>
          <div className="row g-4">
            {similar.map((item, index) => (
              <div className="col-md-6 col-xl-4" key={item.slug}>
                <CarCard car={item} index={index} />
              </div>
            ))}
          </div>
        </div>
      </section>
      <RecentlyViewed exclude={car.slug} />
    </>
  );
}
