// Shared scroll navigation helpers.
//
// Why these exist: a plain React Router <Link> to the route you are already
// on is a no-op (pathname doesn't change), so "click About again after
// scrolling down" did nothing. These helpers make every header item
// re-trigger its destination on every click:
//
// - Page routes: same-route clicks smooth-scroll back to the top.
// - Hash sections: smooth scrollIntoView to the section (the fixed header
//   offset comes from `scroll-padding-top` on <html> in App.css).
// - Cross-page hash targets: ScrollToTop retries until the section mounts.

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function behavior(smooth) {
  return smooth && !prefersReducedMotion() ? "smooth" : "auto";
}

/** Smooth-scroll (or instant, for reduced motion) to the very top of the page. */
export function scrollToTopSmooth() {
  window.scrollTo({ top: 0, left: 0, behavior: behavior(true) });
}

/** Smooth-scroll to an element by id. Returns false when the id is not mounted yet. */
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: behavior(true), block: "start" });
  return true;
}

/**
 * Scroll to a hash target, retrying on animation frames while the destination
 * page mounts its sections. Returns a cancel function for effect cleanup.
 */
export function scrollToHashWhenMounted(hash) {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return () => {};
  let raf = 0;
  let frames = 0;
  const attempt = () => {
    if (scrollToId(id)) return;
    if (++frames < 90) raf = requestAnimationFrame(attempt);
    else window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  };
  raf = requestAnimationFrame(attempt);
  return () => cancelAnimationFrame(raf);
}

/**
 * Run `fn` after the next paint(s). Used after closing the mobile drawer,
 * which locks body scroll while open (`overflow: hidden` on <body>) — the
 * scroll must wait until the unlock effect has run.
 */
export function afterNextPaint(fn) {
  requestAnimationFrame(() => requestAnimationFrame(fn));
}

/** True for clicks that should keep native behaviour (new tab/window etc.). */
export function isModifiedClick(event) {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}
