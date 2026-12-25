import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { Loader } from "../components/Loader";

export function ProtectedLayout() {
  const { session, isLoading } = useAuth();
  if (isLoading) return <Loader />;
  return session ? <Outlet /> : <Navigate to="/login" replace />;
}
