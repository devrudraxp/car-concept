import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, GitCompareArrows, Heart, LogOut, Menu, Search, Shield, User, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { formatLakh, fullName } from "@/utils/formatters";
import { BrandMark } from "./BrandMark";
import { useGarage } from "./GarageProvider";

const navigation = [
  ["Home", "/"],
  ["Products", "/products"],
  ["About", "/about"],
  ["Services", "/services"],
  ["Testimonials", "/testimonials"],
  ["FAQs", "/faqs"],
  ["Contact", "/contact"],
];

export function Header() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { cars, wishlist, compare, notify } = useGarage();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => inputRef.current?.focus(), 100);
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenuOpen(false);
      }
      const target = event.target;
      if (event.key === "/" && target && !["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const normalized = query.trim().toLowerCase();
  const results = normalized
    ? cars
        .filter((car) =>
          `${fullName(car)} ${car.bodyType} ${car.fuel} ${formatLakh(car.price)}`.toLowerCase().includes(normalized)
        )
        .slice(0, 5)
    : cars.filter((car) => car.featured).slice(0, 4);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href) || (href === "/products" && pathname.startsWith("/cars"));

  async function handleLogout() {
    await logout();
    notify("Signed out successfully.", "info");
    if (pathname.startsWith("/admin")) {
      navigate("/");
    }
  }

  return (
    <>
      <header className={`site-header ${scrolled ? "scrolled" : ""}`}>
        <div className="container-xxl header-inner">
          <BrandMark />
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map(([label, href]) => (
              <Link key={href} to={href} className={isActive(href) ? "active" : ""}>
                {label}
                {isActive(href) && <motion.span layoutId="nav-active" className="nav-active-dot" />}
              </Link>
            ))}
          </nav>
          <div className="header-actions">
            <button className="header-icon search-trigger" onClick={() => setSearchOpen(true)} aria-label="Search cars">
              <Search size={19} />
              <span className="key-hint">/</span>
            </button>
            <Link to="/wishlist" className="header-icon desktop-action" aria-label={`Wishlist with ${wishlist.length} cars`}>
              <Heart size={19} />
              {wishlist.length > 0 && (
                <motion.span key={wishlist.length} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="action-count">
                  {wishlist.length}
                </motion.span>
              )}
            </Link>
            <Link to="/compare" className="header-icon desktop-action" aria-label={`Compare ${compare.length} selected cars`}>
              <GitCompareArrows size={19} />
              {compare.length > 0 && (
                <motion.span key={compare.length} initial={{ scale: 0.5 }} animate={{ scale: 1 }} className="action-count">
                  {compare.length}
                </motion.span>
              )}
            </Link>
            {isAdmin && (
              <Link to="/admin" className="header-icon desktop-action" aria-label="Admin dashboard" title="Admin Dashboard">
                <Shield size={18} />
              </Link>
            )}
            {isAuthenticated ? (
              <button
                className="header-icon desktop-action"
                onClick={handleLogout}
                aria-label={`Sign out (${user?.name})`}
                title={`Signed in as ${user?.name} — Click to sign out`}
              >
                <LogOut size={18} />
              </button>
            ) : (
              <Link to="/login" className="header-icon desktop-action" aria-label="Sign in" title="Sign in">
                <User size={18} />
              </Link>
            )}
            <Link to="/products" className="btn-gold header-cta">
              Explore cars <ArrowRight size={16} />
            </Link>
            <button
              className="menu-toggle"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
            >
              <Menu />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div className="mobile-menu" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="mobile-menu-panel"
              initial={{ x: reduceMotion ? 0 : "100%" }}
              animate={{ x: 0 }}
              exit={{ x: reduceMotion ? 0 : "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 32 }}
            >
              <div className="mobile-menu-head">
                <BrandMark />
                <button className="header-icon" onClick={() => setMenuOpen(false)} aria-label="Close navigation">
                  <X />
                </button>
              </div>
              <nav aria-label="Mobile navigation">
                {navigation.map(([label, href], index) => (
                  <motion.div
                    key={href}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: reduceMotion ? 0 : index * 0.045 }}
                  >
                    <Link to={href} className={isActive(href) ? "active" : ""}>
                      <span>0{index + 1}</span>
                      {label}
                      <ArrowRight size={18} />
                    </Link>
                  </motion.div>
                ))}
              </nav>
              <div className="mobile-garage-links">
                <Link to="/wishlist">
                  <Heart size={18} /> Wishlist <span>{wishlist.length}</span>
                </Link>
                <Link to="/compare">
                  <GitCompareArrows size={18} /> Compare <span>{compare.length}</span>
                </Link>
              </div>
              <div className="mobile-garage-links">
                {isAdmin && (
                  <Link to="/admin">
                    <Shield size={18} /> Admin <span>Panel</span>
                  </Link>
                )}
                {isAuthenticated ? (
                  <button className="mobile-search" style={{ marginTop: 0 }} onClick={handleLogout}>
                    <LogOut size={18} /> Sign out ({user?.name?.split(" ")[0]})
                  </button>
                ) : (
                  <Link to="/login">
                    <User size={18} /> Sign in
                  </Link>
                )}
              </div>
              <button
                className="mobile-search"
                onClick={() => {
                  setMenuOpen(false);
                  setSearchOpen(true);
                }}
              >
                <Search size={18} /> Search the collection
              </button>
              <p>Indian car research, considered beautifully.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className="search-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setSearchOpen(false);
            }}
          >
            <motion.div
              className="search-dialog"
              role="dialog"
              aria-modal="true"
              aria-label="Search vehicles"
              initial={{ opacity: 0, y: reduceMotion ? 0 : -24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
            >
              <div className="search-dialog-head">
                <span>Find your next car</span>
                <button onClick={() => setSearchOpen(false)} aria-label="Close search">
                  <X />
                </button>
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  navigate(`/products?q=${encodeURIComponent(query.trim())}`);
                  setSearchOpen(false);
                }}
                className="global-search-form"
              >
                <Search size={23} />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search model, brand, body style or price…"
                  aria-label="Search query"
                />
                <button type="submit" className="btn-gold">
                  Search
                </button>
              </form>
              <div className="search-results-head">
                <span>{normalized ? `${results.length} quick matches` : "Featured shortcuts"}</span>
                <span>Press ESC to close</span>
              </div>
              <div className="global-search-results">
                {results.map((car) => (
                  <Link to={`/cars/${car.slug}`} key={car.slug} className="search-result-item">
                    <span className="search-result-image">
                      <img src={car.image} alt="" className="fill-img" />
                    </span>
                    <span>
                      <small>
                        {car.brand} · {car.bodyType}
                      </small>
                      <strong>{car.model}</strong>
                    </span>
                    <span className="search-result-price">
                      {formatLakh(car.price)}
                      <ArrowRight size={16} />
                    </span>
                  </Link>
                ))}
                {results.length === 0 && (
                  <div className="search-empty">
                    <Search size={28} />
                    <strong>No quick match</strong>
                    <p>Try a brand such as Tata or a category such as SUV.</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
