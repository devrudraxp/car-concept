import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { BrandMark } from "./BrandMark";

export function LoadingScreen() {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(12);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (sessionStorage.getItem("car-concept-intro-seen")) {
      setVisible(false);
      return;
    }
    sessionStorage.setItem("car-concept-intro-seen", "true");
    const duration = reduceMotion ? 180 : 1050;
    const started = performance.now();
    const tick = window.setInterval(() => {
      const elapsed = performance.now() - started;
      setProgress(Math.min(100, Math.round((elapsed / duration) * 100)));
    }, 60);
    const timer = window.setTimeout(() => {
      setProgress(100);
      setVisible(false);
      window.clearInterval(tick);
    }, duration);
    return () => {
      window.clearTimeout(timer);
      window.clearInterval(tick);
    };
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="cinematic-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: reduceMotion ? 0.1 : 0.65, ease: [0.76, 0, 0.24, 1] }}
          aria-label="CAR CONCEPT is loading"
        >
          <div className="loader-road" aria-hidden="true">
            <span />
            <span />
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
            <BrandMark large linked={false} />
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}>
            DRIVING INTO THE FUTURE
          </motion.p>
          <div className="loader-progress" aria-hidden="true">
            <motion.span animate={{ width: `${progress}%` }} transition={{ ease: "easeOut", duration: 0.1 }} />
          </div>
          <span className="loader-percent">{progress.toString().padStart(3, "0")}%</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
