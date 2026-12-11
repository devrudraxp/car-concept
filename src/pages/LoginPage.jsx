import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LoaderCircle, LogIn } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function LoginPage() {
  useDocumentTitle("Sign In");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";
  const [fields, setFields] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const user = await login(fields);
      navigate(user?.role === "admin" && from === "/" ? "/admin" : from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to sign in.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main-content" className="inner-page">
      <section className="section-space">
        <div className="container" style={{ maxWidth: 520 }}>
          <span className="eyebrow"><i />Welcome back</span>
          <h1 style={{ fontSize: "clamp(2.4rem,5vw,3.6rem)", marginBottom: 12 }}>Sign in to <em>CAR CONCEPT</em></h1>
          <p className="text-secondary mb-4">Access your wishlist, comparisons and enquiries. Administrators are redirected to the dashboard.</p>
          <form onSubmit={submit} className="glass-panel" style={{ padding: 28, borderRadius: 12 }} noValidate>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <div className="mb-3">
              <label htmlFor="login-email" className="form-label">Email address</label>
              <input id="login-email" type="email" className="form-control" value={fields.email} onChange={(e) => setFields({ ...fields, email: e.target.value })} required autoComplete="email" />
            </div>
            <div className="mb-4">
              <label htmlFor="login-password" className="form-label">Password</label>
              <input id="login-password" type="password" className="form-control" value={fields.password} onChange={(e) => setFields({ ...fields, password: e.target.value })} required autoComplete="current-password" />
            </div>
            <button type="submit" className="btn-gold w-100" disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={18} /> : <LogIn size={18} />} {busy ? "Signing in…" : "Sign in"}
            </button>
            <p className="mt-3 mb-0 text-center text-secondary">New to CAR CONCEPT? <Link to="/register" className="text-link">Create an account</Link></p>
          </form>
        </div>
      </section>
    </main>
  );
}
