import { useState } from "react";
import { EnquiryForm } from "./EnquiryForm";

export function ServiceEnquiry() {
  const [service, setService] = useState("consultation");
  return (
    <div id="assistance" className="service-enquiry-shell">
      <div className="service-intent-tabs" role="tablist" aria-label="Enquiry type">
        <button className={service === "consultation" ? "active" : ""} onClick={() => setService("consultation")}>
          Buying consultation
        </button>
        <button className={service === "selling" ? "active" : ""} onClick={() => setService("selling")}>
          Selling assistance
        </button>
        <button className={service === "callback" ? "active" : ""} onClick={() => setService("callback")}>
          Request a callback
        </button>
      </div>
      <EnquiryForm
        key={service}
        type={service}
        channel="service"
        title={
          service === "selling"
            ? "Tell us about the car you’re selling."
            : service === "callback"
              ? "Choose a conversation, not a sales pitch."
              : "Build a brief around your actual driving."
        }
        intro={
          service === "selling"
            ? "Include your model, year, city, kilometres and service history. We will record the request for selling-assistance follow-up."
            : "Your request is stored with the selected intent so the follow-up begins with useful context."
        }
      />
    </div>
  );
}
