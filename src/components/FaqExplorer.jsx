import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Search } from "lucide-react";
import { useState } from "react";
import { faqs } from "@/data/content";

export function FaqExplorer() {
  const categories = ["All", ...Array.from(new Set(faqs.map((faq) => faq.category)))];
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(0);
  const reduceMotion = useReducedMotion();

  const filtered = faqs
    .map((faq, index) => ({ ...faq, index }))
    .filter(
      (faq) =>
        (category === "All" || faq.category === category) &&
        `${faq.question} ${faq.answer}`.toLowerCase().includes(query.toLowerCase().trim())
    );

  return (
    <div className="faq-explorer">
      <div className="faq-tools">
        <label>
          <Search size={19} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search questions about price, EMI, EVs…"
            aria-label="Search frequently asked questions"
          />
        </label>
        <div className="faq-categories">
          {categories.map((item) => (
            <button
              className={category === item ? "active" : ""}
              onClick={() => {
                setCategory(item);
                setOpen(null);
              }}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="faq-list">
        <AnimatePresence initial={false} mode="popLayout">
          {filtered.map((faq) => {
            const isOpen = open === faq.index;
            return (
              <motion.article
                layout
                key={faq.index}
                className={`faq-item ${isOpen ? "open" : ""}`}
                initial={{ opacity: 0, y: reduceMotion ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : faq.index)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${faq.index}`}
                >
                  <span>
                    <small>{faq.category}</small>
                    {faq.question}
                  </span>
                  <motion.i animate={{ rotate: isOpen ? 180 : 0 }}>
                    <ChevronDown size={19} />
                  </motion.i>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${faq.index}`}
                      className="faq-answer"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduceMotion ? 0.08 : 0.3 }}
                    >
                      <p>{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
      {filtered.length === 0 && (
        <div className="no-results">
          <Search size={34} />
          <h2>No matching answer yet.</h2>
          <p>Try a broader term, or send your specific question through the enquiry desk.</p>
          <button
            className="btn-outline-light"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            Show all questions
          </button>
        </div>
      )}
    </div>
  );
}
