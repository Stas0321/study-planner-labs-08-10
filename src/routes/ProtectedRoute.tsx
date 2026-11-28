import { Navigate, Outlet, useLocation } from "react-router";
import { useAuth } from "../context/authContext";
export function ProtectedRoute() {
  const auth = useAuth();
  const location = useLocation();
  return auth.isAuthenticated ? (
    <Outlet />
  ) : (
    <Navigate
      to="/login"
      replace
      state={{ from: location.pathname + location.search }}
    />
  );
}
