import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LoaderCircle, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export default function RegisterPage() {
  useDocumentTitle("Create Account");
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fields, setFields] = useState({ name: "", email: "", phone: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (fields.password.length < 8) { setError("Password must be at least 8 characters long."); return; }
    if (fields.password !== fields.confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      await register({ name: fields.name, email: fields.email, phone: fields.phone || undefined, password: fields.password });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to create your account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main id="main-content" className="inner-page">
      <section className="section-space">
        <div className="container" style={{ maxWidth: 560 }}>
          <span className="eyebrow"><i />Join CAR CONCEPT</span>
          <h1 style={{ fontSize: "clamp(2.4rem,5vw,3.6rem)", marginBottom: 12 }}>Create your <em>account</em></h1>
          <p className="text-secondary mb-4">Save cars to your wishlist, compare side by side and track enquiries — synced to PostgreSQL.</p>
          <form onSubmit={submit} className="glass-panel" style={{ padding: 28, borderRadius: 12 }} noValidate>
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            <div className="mb-3">
              <label htmlFor="reg-name" className="form-label">Full name</label>
              <input id="reg-name" className="form-control" value={fields.name} onChange={(e) => setFields({ ...fields, name: e.target.value })} required autoComplete="name" />
            </div>
            <div className="mb-3">
              <label htmlFor="reg-email" className="form-label">Email address</label>
              <input id="reg-email" type="email" className="form-control" value={fields.email} onChange={(e) => setFields({ ...fields, email: e.target.value })} required autoComplete="email" />
            </div>
            <div className="mb-3">
              <label htmlFor="reg-phone" className="form-label">Mobile number <span className="text-secondary">(optional, 10-digit Indian)</span></label>
              <input id="reg-phone" className="form-control" value={fields.phone} onChange={(e) => setFields({ ...fields, phone: e.target.value })} autoComplete="tel" inputMode="tel" />
            </div>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label htmlFor="reg-password" className="form-label">Password</label>
                <input id="reg-password" type="password" className="form-control" value={fields.password} onChange={(e) => setFields({ ...fields, password: e.target.value })} required autoComplete="new-password" />
              </div>
              <div className="col-md-6">
                <label htmlFor="reg-confirm" className="form-label">Confirm password</label>
                <input id="reg-confirm" type="password" className="form-control" value={fields.confirm} onChange={(e) => setFields({ ...fields, confirm: e.target.value })} required autoComplete="new-password" />
              </div>
            </div>
            <button type="submit" className="btn-gold w-100" disabled={busy}>
              {busy ? <LoaderCircle className="spin" size={18} /> : <UserPlus size={18} />} {busy ? "Creating account…" : "Create account"}
            </button>
            <p className="mt-3 mb-0 text-center text-secondary">Already registered? <Link to="/login" className="text-link">Sign in</Link></p>
          </form>
        </div>
      </section>
    </main>
  );
}
