import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import { Loader } from "../components/Loader";

export function AuthLayout() {
  const { session, isLoading } = useAuth();
  if (isLoading) return <Loader />;
  if (session) return <Navigate to="/" replace />;

  return (
    <main className="grid min-h-screen place-items-center bg-sky-950 p-4">
      <div className="w-full max-w-xl overflow-hidden rounded-2xl bg-white">
        {/* taxi checker band */}
        <div
          aria-hidden
          className="h-6 bg-[repeating-conic-gradient(#111827_0_25%,#facc15_0_50%)] bg-size-[24px_24px]"
        />
        <div className="p-6">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
