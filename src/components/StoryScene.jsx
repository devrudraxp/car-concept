import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowRight, Check, GitCompareArrows, Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useGarage } from "./GarageProvider";

export function StoryScene() {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { cars } = useGarage();
  const [finalActive, setFinalActive] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const leftX = useTransform(scrollYProgress, [0.12, 0.62], [reduceMotion ? "0%" : "0%", reduceMotion ? "0%" : "54%"]);
  const rightX = useTransform(scrollYProgress, [0.12, 0.62], [reduceMotion ? "0%" : "0%", reduceMotion ? "0%" : "-54%"]);
  const sideOpacity = useTransform(scrollYProgress, [0.48, 0.72], [1, reduceMotion ? 1 : 0]);
  const centerScale = useTransform(scrollYProgress, [0.45, 0.8], [1, reduceMotion ? 1 : 1.12]);
  const centerClip = useTransform(
    scrollYProgress,
    [0.5, 0.85],
    ["inset(0% 0% 0% 0% round 20px)", reduceMotion ? "inset(0% 0% 0% 0% round 20px)" : "inset(8% 10% 8% 10% round 28px)"]
  );
  const introOpacity = useTransform(scrollYProgress, [0, 0.28, 0.45], [1, 1, reduceMotion ? 1 : 0]);
  const finalOpacity = useTransform(scrollYProgress, [0.55, 0.78], [reduceMotion ? 1 : 0, 1]);
  const finalY = useTransform(scrollYProgress, [0.55, 0.8], [reduceMotion ? 0 : 40, 0]);
  useMotionValueEvent(scrollYProgress, "change", (latest) => setFinalActive(latest > 0.55));

  const stageCars = useMemo(() => {
    const pick = (slug, fallbackIdx) => cars.find((c) => c.slug === slug) ?? cars[fallbackIdx] ?? cars[0];
    return [pick("tata-nexon", 0), pick("hyundai-creta-electric", 1), pick("mahindra-xuv700", 2)];
  }, [cars]);

  return (
    <section className="story-scene" id="story" ref={ref}>
      <div className="story-sticky container-xxl">
        <motion.div className="story-intro" style={{ opacity: introOpacity }}>
          <span className="eyebrow">
            <i />A clearer way to choose
          </span>
          <h2>
            From endless options
            <br />
            to <em>one confident decision.</em>
          </h2>
        </motion.div>
        <div className="story-stage">
          <motion.article
            className="story-panel story-left"
            style={{ x: leftX, opacity: sideOpacity, rotate: reduceMotion ? 0 : -4 }}
          >
            <div className="story-panel-image">
              <img src={stageCars[0]?.image} alt="Discovery stage with Tata Nexon editorial imagery" className="fill-img" />
            </div>
            <div className="story-panel-copy">
              <span>01 · DISCOVER</span>
              <Search size={22} />
              <h3>Find your fit.</h3>
              <p>Filter by the way you drive, not just the badge you recognise.</p>
            </div>
          </motion.article>
          <motion.article className="story-panel story-center" style={{ scale: centerScale, clipPath: centerClip }}>
            <div className="story-panel-image">
              <img src={stageCars[1]?.image} alt="Comparison stage with electric vehicle charging imagery" className="fill-img" />
            </div>
            <div className="story-panel-copy">
              <span>02 · COMPARE</span>
              <GitCompareArrows size={22} />
              <h3>See the difference.</h3>
              <p>Put price, power, efficiency and safety into the same frame.</p>
            </div>
          </motion.article>
          <motion.article
            className="story-panel story-right"
            style={{ x: rightX, opacity: sideOpacity, rotate: reduceMotion ? 0 : 4 }}
          >
            <div className="story-panel-image">
              <img src={stageCars[2]?.image} alt="Decision stage with Mahindra XUV700 editorial imagery" className="fill-img" />
            </div>
            <div className="story-panel-copy">
              <span>03 · DECIDE</span>
              <Check size={22} />
              <h3>Plan the real cost.</h3>
              <p>Model your EMI and arrive at the showroom with better questions.</p>
            </div>
          </motion.article>
        </div>
        <motion.div
          className="story-final"
          style={{
            opacity: finalOpacity,
            y: finalY,
            visibility: finalActive || reduceMotion ? "visible" : "hidden",
            pointerEvents: finalActive || reduceMotion ? "auto" : "none",
          }}
        >
          <span>ONE GARAGE. EVERY POSSIBILITY.</span>
          <h3>
            Your next car,
            <br />
            <em>beautifully resolved.</em>
          </h3>
          <Link to="/products" className="btn-gold">
            Start your shortlist <ArrowRight size={17} />
          </Link>
        </motion.div>
        <div className="story-progress">
          <motion.span style={{ scaleX: scrollYProgress }} />
        </div>
      </div>
    </section>
  );
}
