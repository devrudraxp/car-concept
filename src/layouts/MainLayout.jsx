import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CompareTray } from "@/components/CompareTray";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoadingScreen } from "@/components/LoadingScreen";
import { RouteTransition } from "@/components/RouteTransition";
import { scrollToHashWhenMounted } from "@/utils/scrollNavigation";

/**
 * Landing behaviour after routing:
 * - Hash in URL (e.g. /#featured, /services#finance): smooth-scroll to that
 *   section once it mounts (header offset via <html> scroll-padding-top).
 * - No hash: instant scroll to the top of the new page.
 * Same-route repeat clicks are handled in Header (pathname/hash unchanged,
 * so this effect intentionally does not refire for them).
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) return scrollToHashWhenMounted(hash);
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    return undefined;
  }, [pathname, hash]);
  return null;
}

export default function MainLayout() {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <LoadingScreen />
      <Header />
      <RouteTransition>
        <Outlet />
      </RouteTransition>
      <Footer />
      <CompareTray />
    </>
  );
}
