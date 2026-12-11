import { Link } from "react-router-dom";

export function BrandMark({ large = false, linked = true }) {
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
    <Link to="/" aria-label="CAR CONCEPT home" className="brand-link">
      {content}
    </Link>
  ) : (
    content
  );
}
