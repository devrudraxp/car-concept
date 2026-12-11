import { Check, Copy, Mail, MessageCircle, Share2 } from "lucide-react";
import { useState } from "react";
import { whatsappUrl } from "./EnquiryForm";

export function ContactChannels() {
  const [copied, setCopied] = useState(false);
  const pageUrl = import.meta.env.VITE_SITE_URL || (typeof window !== "undefined" ? window.location.origin : "http://localhost:5173");

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="contact-channels" id="whatsapp">
      <a
        href={whatsappUrl("Hello CAR CONCEPT, I would like help researching my next car in India.")}
        target="_blank"
        rel="noreferrer"
      >
        <MessageCircle size={21} />
        <span>
          <strong>WhatsApp hand-off</strong>
          <small>Open a draft; choose recipient and send yourself</small>
        </span>
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent("CAR CONCEPT — Indian car research")}&body=${encodeURIComponent(
          `Explore CAR CONCEPT: ${pageUrl}`
        )}`}
      >
        <Mail size={21} />
        <span>
          <strong>Share by email</strong>
          <small>Send the platform to your own contact</small>
        </span>
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(pageUrl)}`}
        target="_blank"
        rel="noreferrer"
      >
        <Share2 size={21} />
        <span>
          <strong>Share on LinkedIn</strong>
          <small>Open LinkedIn’s sharing composer</small>
        </span>
      </a>
      <button onClick={copy}>
        {copied ? <Check size={21} /> : <Copy size={21} />}
        <span>
          <strong>{copied ? "Website link copied" : "Copy website link"}</strong>
          <small>Share CAR CONCEPT on any social platform</small>
        </span>
      </button>
    </div>
  );
}
