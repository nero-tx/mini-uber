import { useState } from "react";
import { Navigate, Outlet } from "react-router";
import { useAuth } from "../hooks/useAuth";
import {
  LogOut,
  Phone,
  CarFront,
  ShieldCheck,
  UserRound,
  AlertCircle,
} from "lucide-react";
import { Loader } from "../components/Loader";

const MainLayout = () => {
  const { session, isLoading, logout } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState("");

  if (isLoading)
    return <Loader />
  if (!session) return <Navigate to="/login" replace />;

  const { user, driver } = session;

  async function handleLogout() {
    setLeaving(true);
    setError("");
    try {
      await logout();
    } catch {
      setError("Couldn't log out. Check your connection and try again.");
      setLeaving(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-sky-900 bg-sky-950 text-white shadow-lg shadow-slate-900/10">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          {/* User Info */}
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-yellow-400 ring-1 ring-white/10">
              {user.role === "captain" ? (
                <CarFront size={22} />
              ) : (
                <UserRound size={22} />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-sm font-bold sm:text-base">
                  {user.name}
                </h1>

                <span className="inline-flex items-center gap-1 rounded-md bg-yellow-400 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-950">
                  <ShieldCheck size={12} />
                  {user.role === "captain" ? "Captain" : "User"}
                </span>
              </div>

              <div className="mt-1 flex min-w-0 items-center gap-2 text-xs text-sky-200 sm:text-sm">
                <Phone size={13} className="shrink-0" />

                <span className="truncate">{user.phone}</span>

                {driver && (
                  <>
                    <span className="text-sky-700">•</span>
                    <span className="hidden truncate sm:inline">
                      {driver.vehicleModel} · {driver.vehiclePlate}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            disabled={leaving}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-semibold text-white transition hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-yellow-400 disabled:cursor-not-allowed disabled:opacity-50 sm:px-4 sm:text-sm"
          >
            <LogOut size={16} />

            <span className="hidden sm:inline">
              {leaving ? "Logging out..." : "Log out"}
            </span>
          </button>
        </div>

        {/* Yellow / Black Road Accent */}
        <div
          aria-hidden="true"
          className="h-1 bg-[repeating-linear-gradient(135deg,#facc15_0px,#facc15_8px,#0f172a_8px,#0f172a_16px)]"
        />
      </header>

      {/* Error */}
      {error && (
        <div role="alert" className="border-b border-red-200 bg-red-50">
          <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-3 text-sm font-medium text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            <p>{error}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 sm:py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/70">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 text-xs text-slate-400 sm:px-6">
          <span className="font-semibold tracking-wide">FIND YOUR WAY</span>

          <span>Ride smarter.</span>
        </div>
      </footer>
    </div>
  );
};

export default MainLayout;
