import { LoaderCircle } from "lucide-react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function ProtectedRoute({ children, requireAdmin = false }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main id="main-content" className="inner-page">
        <div className="container-xxl section-space text-center">
          <LoaderCircle className="spin" size={28} />
          <p className="mt-3 text-secondary">Verifying session…</p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <main id="main-content" className="inner-page">
        <div className="container-xxl section-space">
          <div className="empty-garage">
            <span>403 · RESTRICTED</span>
            <h2>Administrator access required.</h2>
            <p>Your account does not have administrator privileges for the CAR CONCEPT dashboard.</p>
          </div>
        </div>
      </main>
    );
  }

  return children;
}
