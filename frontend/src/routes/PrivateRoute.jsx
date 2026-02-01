import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { PageLoader } from "../components/LoadingSpinner";

export default function PrivateRoute({ children, permission }) {
  const { user, loading, ready } = useAuth();

  if (!ready || loading) {
    return <PageLoader />;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (permission && !user.permissions.includes(permission)) {
    return <Navigate to="/" />;
  }

  return children;
}
