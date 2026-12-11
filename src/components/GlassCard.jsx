import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

/**
 * TiltCard — the CarCard tilt/entrance animation, generalised for every card
 * type on the site (services, articles, testimonials, finance, journal…).
 * Adds a cursor spotlight (CSS vars --mx/--my) + shine sweep via .glass-card.
 */
export function TiltCard({ children, className = "", index = 0, delay, tilt = true, as = "div", style, ...rest }) {
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [3, -3]), { stiffness: 220, damping: 24 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-3, 3]), { stiffness: 220, damping: 24 });
  const Tag = motion[as] || motion.div;

  function handleMove(event) {
    const el = event.currentTarget;
    const rect = el.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
    if (!tilt || reduceMotion || window.matchMedia("(pointer: coarse)").matches) return;
    x.set(px - 0.5);
    y.set(py - 0.5);
  }

  return (
    <Tag
      className={`glass-card ${className}`}
      initial={{ opacity: 0, y: reduceMotion ? 0 : 34, scale: reduceMotion ? 1 : 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={reduceMotion ? undefined : { y: -6 }}
      transition={{ duration: reduceMotion ? 0.12 : 0.6, delay: reduceMotion ? 0 : (delay ?? Math.min(index * 0.07, 0.28)), ease: [0.22, 1, 0.36, 1] }}
      style={{ rotateX: tilt && !reduceMotion ? rotateX : 0, rotateY: tilt && !reduceMotion ? rotateY : 0, transformPerspective: 1100, ...style }}
      onMouseMove={handleMove}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export const GlassCard = TiltCard;
