import { motion, useReducedMotion } from "framer-motion";

export function Reveal({ children, className = "", delay = 0, direction = "up" }) {
  const reduceMotion = useReducedMotion();
  const offset = reduceMotion
    ? 0
    : direction === "up"
      ? 42
      : direction === "left"
        ? -42
        : direction === "right"
          ? 42
          : 0;

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        x: direction === "up" || direction === "none" ? 0 : offset,
        y: direction === "up" ? offset : 0,
      }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{
        duration: reduceMotion ? 0.15 : 0.75,
        delay: reduceMotion ? 0 : delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, copy, align = "left" }) {
  return (
    <Reveal className={`section-heading ${align === "center" ? "text-center mx-auto" : ""}`}>
      <span className="eyebrow">
        <i />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {copy && <p>{copy}</p>}
    </Reveal>
  );
}
