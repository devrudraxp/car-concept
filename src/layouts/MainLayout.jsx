import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { CompareTray } from "@/components/CompareTray";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { LoadingScreen } from "@/components/LoadingScreen";
import { RouteTransition } from "@/components/RouteTransition";

export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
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
