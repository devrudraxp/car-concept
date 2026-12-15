import { Link, useLocation, useNavigate } from "react-router-dom";

export function BrandMark({ large = false, linked = true, onNavigate }) {
  const location = useLocation();
  const navigate = useNavigate();

  // Logo click contract (from every page, incl. Admin):
  // - Always land on the homepage ("/") at the very top, in its initial state.
  // - From another page: SPA-navigate home (HomePage remounts fresh) and
  //   scroll to the top (ScrollToTop also enforces this on route change).
  // - Already on the homepage: scroll to top and reload so the page restarts
  //   in its initial state. Modifier clicks keep native new-tab behaviour.
  function handleClick(event) {
    onNavigate?.();
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (location.pathname === "/") {
      window.scrollTo({ top: 0, left: 0, behavior: "auto" });
      window.location.reload();
      return;
    }
    navigate("/");
    requestAnimationFrame(() => window.scrollTo({ top: 0, left: 0, behavior: "auto" }));
  }

  const content = (
    <span className={`brand-mark ${large ? "brand-mark-large" : ""}`}>
      <span className="brand-symbol" aria-hidden="true">
        <i />
        <i />
      </span>
      <span className="brand-words">
        <strong>CAR</strong>
        <span>CONCEPT</span>
      </span>
    </span>
  );
  return linked ? (
    <Link to="/" onClick={handleClick} aria-label="CAR CONCEPT home" className="brand-link">
      {content}
    </Link>
  ) : (
    content
  );
}
