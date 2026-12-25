import { useEffect, useState } from "react";
import { Car, MapPin } from "lucide-react";

const styles = `
@keyframes loader-in { from { opacity: 0 } to { opacity: 1 } }
@keyframes loader-drive {
  0% { left: 0; opacity: 0 }
  15%, 85% { opacity: 1 }
  100% { left: calc(100% - 3rem); opacity: 0 }
}
@keyframes loader-road { to { background-position-x: -2rem } }

/* short delay: a fast session check never flashes the loader */
.loader { animation: loader-in .3s ease-out .2s both }
.loader-car { animation: loader-drive 1.8s ease-in-out infinite }
.loader-road {
  background: repeating-linear-gradient(90deg, #94a3b8 0 1rem, transparent 1rem 2rem);
  animation: loader-road .6s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .loader-car { animation: none; left: calc(50% - 1.5rem) }
  .loader-road { animation: none }
}
`;

export function Loader({ message = "Getting your ride ready…" }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <main className="loader flex min-h-dvh flex-col items-center justify-center gap-6 bg-sky-50 p-8 text-center">
      <style>{styles}</style>

      <div aria-hidden className="w-56">
        <div className="relative h-14">
          <div className="loader-car absolute bottom-1 flex size-12 items-center justify-center rounded-2xl bg-yellow-400 text-slate-900 shadow-lg">
            <Car className="size-7" />
          </div>
          <MapPin className="absolute -right-8 bottom-1 size-8 fill-sky-900 text-sky-50" />
        </div>
        <div className="loader-road h-1 rounded-full" />
      </div>

      <p role="status" className="text-lg font-semibold text-slate-900">
        {message}
      </p>

      {slow && (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            This is taking longer than usual. Check your connection.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-xl bg-sky-900 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-800"
          >
            Try again
          </button>
        </div>
      )}
    </main>
  );
}
