import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, LoaderCircle, MessageCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import { getCar } from "@/data/cars";
import { enquiryService } from "@/services/enquiryService";
import { fullName } from "@/utils/formatters";
import { validEmail, validIndianPhone } from "@/utils/validation";
import { useGarage } from "./GarageProvider";

export function whatsappUrl(message) {
  const configured = (import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  return `https://wa.me/${configured ? configured : ""}?text=${encodeURIComponent(message)}`;
}

export function EnquiryForm({
  defaultCar = "",
  type = "vehicle",
  channel = "enquiry",
  title = "Request a considered callback.",
  intro = "Tell us what you are considering. Your request will be recorded for follow-up by the CAR CONCEPT enquiry desk.",
  compact = false,
}) {
  const { cars } = useGarage();
  const initialCar = defaultCar ? getCar(defaultCar, cars) : null;
  const [fields, setFields] = useState({
    name: "",
    phone: "",
    email: "",
    carSlug: defaultCar,
    message: initialCar
      ? `I would like to know more about the ${fullName(initialCar)} and request a callback.`
      : "",
    website: "",
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [reference, setReference] = useState("");

  const update = (key, value) => {
    setFields((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  };

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (fields.name.trim().length < 2) nextErrors.name = "Enter your full name.";
    if (!validIndianPhone(fields.phone)) nextErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    if (!validEmail(fields.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (fields.message.trim().length < 10) nextErrors.message = "Add at least 10 characters so we can help.";
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setStatus("loading");
    setErrors({});
    try {
      let data;
      if (channel === "contact") {
        data = await enquiryService.submitContact({ ...fields, intent: type });
      } else if (channel === "service") {
        data = await enquiryService.submitServiceEnquiry({ ...fields, serviceType: type });
      } else {
        data = await enquiryService.submitEnquiry({ ...fields, type });
      }
      setReference(data.reference || "Recorded");
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setErrors({
        form: error instanceof Error ? error.message : "Your enquiry could not be recorded. Please try again.",
      });
    }
  }

  const selectedCar = fields.carSlug ? getCar(fields.carSlug, cars) : null;
  const whatsappMessage = `Hello CAR CONCEPT, I am ${fields.name || "interested in a car"}. ${
    selectedCar ? `Vehicle: ${fullName(selectedCar)}. ` : ""
  }${fields.message || "Please help me with my vehicle shortlist."}`;

  return (
    <div className={`enquiry-form-wrap glass-panel ${compact ? "compact" : ""}`}>
      <AnimatePresence mode="wait">
        {status === "success" ? (
          <motion.div
            className="enquiry-success"
            key="success"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", delay: 0.1 }}>
              <CheckCircle2 size={34} />
            </motion.span>
            <small>ENQUIRY RECORDED</small>
            <h3>Thank you, {fields.name.split(" ")[0]}.</h3>
            <p>Your request was successfully written to the CAR CONCEPT PostgreSQL database.</p>
            <div className="enquiry-reference">
              <span>REFERENCE</span>
              <strong>{reference}</strong>
            </div>
            <p className="success-small">
              Keep this reference for your records. This is not a dealer booking or loan approval.
            </p>
            <button
              className="btn-outline-light"
              onClick={() => {
                setStatus("idle");
                setReference("");
                setFields({ name: "", phone: "", email: "", carSlug: defaultCar, message: "", website: "" });
              }}
            >
              <RotateCcw size={16} /> Send another enquiry
            </button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="form-heading">
              <span className="eyebrow">
                <i />
                Enquiry desk
              </span>
              <h2>{title}</h2>
              <p>{intro}</p>
            </div>
            <form onSubmit={submit} noValidate>
              <input
                className="honeypot"
                tabIndex={-1}
                autoComplete="off"
                value={fields.website}
                onChange={(event) => update("website", event.target.value)}
                aria-hidden="true"
              />
              <div className="row g-3">
                <div className={compact ? "col-12" : "col-md-6"}>
                  <label className="form-label" htmlFor={`${type}-name`}>
                    Full name
                  </label>
                  <input
                    className={`form-control dark-input ${errors.name ? "invalid" : ""}`}
                    id={`${type}-name`}
                    value={fields.name}
                    onChange={(event) => update("name", event.target.value)}
                    placeholder="e.g. Aditi Sharma"
                    autoComplete="name"
                  />
                  {errors.name && <span className="field-error">{errors.name}</span>}
                </div>
                <div className={compact ? "col-12" : "col-md-6"}>
                  <label className="form-label" htmlFor={`${type}-phone`}>
                    Mobile number
                  </label>
                  <div className={`phone-input ${errors.phone ? "invalid" : ""}`}>
                    <span>+91</span>
                    <input
                      id={`${type}-phone`}
                      type="tel"
                      inputMode="numeric"
                      value={fields.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      placeholder="98765 43210"
                      autoComplete="tel"
                    />
                  </div>
                  {errors.phone && <span className="field-error">{errors.phone}</span>}
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor={`${type}-email`}>
                    Email address
                  </label>
                  <input
                    className={`form-control dark-input ${errors.email ? "invalid" : ""}`}
                    id={`${type}-email`}
                    type="email"
                    value={fields.email}
                    onChange={(event) => update("email", event.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {errors.email && <span className="field-error">{errors.email}</span>}
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor={`${type}-car`}>
                    Preferred car <span>(optional)</span>
                  </label>
                  <select
                    className="form-select dark-input"
                    id={`${type}-car`}
                    value={fields.carSlug}
                    onChange={(event) => update("carSlug", event.target.value)}
                  >
                    <option value="">I am still exploring</option>
                    {cars.map((car) => (
                      <option value={car.slug} key={car.slug}>
                        {fullName(car)}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-12">
                  <label className="form-label" htmlFor={`${type}-message`}>
                    {type === "selling" ? "Tell us about your car" : "How can we help?"}
                  </label>
                  <textarea
                    className={`form-control dark-input ${errors.message ? "invalid" : ""}`}
                    id={`${type}-message`}
                    rows={compact ? 3 : 4}
                    value={fields.message}
                    onChange={(event) => update("message", event.target.value)}
                    placeholder={
                      type === "selling"
                        ? "Model, year, kilometres driven, city and service history…"
                        : "Your preferred timeline, budget or questions…"
                    }
                  />
                  {errors.message && <span className="field-error">{errors.message}</span>}
                </div>
              </div>
              {errors.form && (
                <motion.div className="form-error-banner" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} role="alert">
                  {errors.form}
                </motion.div>
              )}
              <button className="btn-gold submit-enquiry" disabled={status === "loading"}>
                {status === "loading" ? (
                  <>
                    <LoaderCircle className="spin" size={18} /> Recording enquiry…
                  </>
                ) : (
                  <>
                    Send enquiry <ArrowRight size={17} />
                  </>
                )}
              </button>
              <p className="form-privacy">
                Your details are used only to process this enquiry. A success message means the database accepted your
                request, not that a dealer booking was made.
              </p>
            </form>
            <div className="whatsapp-handoff">
              <span>Prefer to review your message in WhatsApp?</span>
              <a href={whatsappUrl(whatsappMessage)} target="_blank" rel="noreferrer">
                <MessageCircle size={17} /> Continue in WhatsApp <ArrowRight size={15} />
              </a>
              <small>
                Opens WhatsApp with a draft. You choose the recipient and press send; this does not create a website
                enquiry.
              </small>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
