import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { enquiryService } from "@/services/enquiryService";
import { validEmail } from "@/utils/validation";

export function Newsletter({ compact = false }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");

  async function subscribe(event) {
    event.preventDefault();
    if (!validEmail(email.trim())) {
      setStatus("error");
      setMessage("Enter a valid email address.");
      return;
    }
    setStatus("loading");
    setMessage("");
    try {
      const data = await enquiryService.subscribeNewsletter(email.trim());
      setStatus("success");
      setMessage(data.message || "Subscription saved.");
      setEmail("");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Subscription could not be saved.");
    }
  }

  return (
    <div className={`newsletter-block ${compact ? "compact" : ""}`}>
      {!compact && (
        <>
          <span className="eyebrow">
            <i />
            The CAR CONCEPT edit
          </span>
          <h2>A smarter drive starts in your inbox.</h2>
          <p>
            Thoughtful buying guides, new-car explainers and practical ownership notes. No fabricated deals or noisy
            daily alerts.
          </p>
        </>
      )}
      <form onSubmit={subscribe} className="newsletter-form" noValidate>
        <label className="visually-hidden" htmlFor={compact ? "footer-email" : "newsletter-email"}>
          Email address
        </label>
        <input
          id={compact ? "footer-email" : "newsletter-email"}
          type="email"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status !== "loading") setStatus("idle");
          }}
          placeholder="Your email address"
          autoComplete="email"
          required
        />
        <button className="btn-gold" disabled={status === "loading"}>
          {status === "loading" ? (
            <LoaderCircle className="spin" size={18} />
          ) : status === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <ArrowRight size={18} />
          )}
          <span>{compact ? "Subscribe" : "Join the edit"}</span>
        </button>
      </form>
      <AnimatePresence mode="wait">
        {message && (
          <motion.p
            key={message}
            className={`form-note ${status}`}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role={status === "error" ? "alert" : "status"}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
      <small>
        By subscribing, you agree to receive CAR CONCEPT editorial updates. You can request removal through the contact
        form.
      </small>
    </div>
  );
}
