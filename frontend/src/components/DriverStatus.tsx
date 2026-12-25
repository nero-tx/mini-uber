import type { ReactNode } from "react";
import { Car, Moon, Navigation, Radar } from "lucide-react";

const tones = {
  offline: { badge: "bg-slate-200 text-slate-600", dot: "bg-slate-400" },
  searching: { badge: "bg-yellow-400 text-slate-900", dot: "bg-yellow-500" },
  active: { badge: "bg-emerald-700 text-white", dot: "bg-emerald-600" },
};

type Tone = keyof typeof tones;

/** Pulsing dot; stays still when the user prefers reduced motion */
function LiveDot({ tone }: { tone: Tone }) {
  return (
    <span aria-hidden className="relative flex size-2.5">
      {tone !== "offline" && (
        <span
          className={`absolute inline-flex size-full rounded-full opacity-60 motion-safe:animate-ping ${tones[tone].dot}`}
        />
      )}
      <span
        className={`relative inline-flex size-2.5 rounded-full ${tones[tone].dot}`}
      />
    </span>
  );
}

/** Full panel for states with no trips to show */
export function EmptyState({
  tone,
  label,
  title,
  text,
  icon,
  children,
}: {
  tone: Tone;
  label: string;
  title: string;
  text: string;
  icon: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      role="status"
      className="mx-auto flex container flex-col items-center gap-3 rounded-2xl bg-sky-50 px-6 py-10 text-center"
    >
      <div className="relative mb-2 flex size-24 items-center justify-center">
        {tone === "searching" && (
          <span
            aria-hidden
            className="absolute inset-2 rounded-full bg-yellow-300 opacity-60 motion-safe:animate-ping [animation-duration:2s]"
          />
        )}
        <span
          aria-hidden
          className={`relative flex size-16 items-center justify-center rounded-2xl shadow-lg ${tones[tone].badge}`}
        >
          {icon}
        </span>
      </div>
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-600">
        <LiveDot tone={tone} />
        {label}
      </p>
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      <p className="text-sm text-slate-600">{text}</p>
      {children}
    </section>
  );
}

export function OfflineState({ onGoOnline }: { onGoOnline?: () => void }) {
  return (
    <EmptyState
      tone="offline"
      label="Offline"
      title="You're off the road"
      text="Go online to start seeing trips near you."
      icon={<Moon className="size-8" />}
    >
      {onGoOnline && (
        <button
          type="button"
          onClick={onGoOnline}
          className="mt-2 w-full rounded-xl bg-yellow-400 py-3 font-semibold text-slate-900 hover:bg-yellow-300"
        >
          Go online
        </button>
      )}
    </EmptyState>
  );
}

export function WaitingState() {
  return (
    <EmptyState
      tone="searching"
      label="Online"
      title="Looking for trips"
      text="New requests will show up here."
      icon={<Radar className="size-8" />}
    />
  );
}

/** Slim banner above trip cards */
export function StatusBar({
  tone,
  title,
  icon,
}: {
  tone: Tone;
  title: string;
  icon: ReactNode;
}) {
  return (
    <div
      role="status"
      className="mb-3 flex items-center gap-3 rounded-xl bg-sky-900 px-4 py-3 text-white"
    >
      <span
        aria-hidden
        className={`flex size-9 items-center justify-center rounded-lg ${tones[tone].badge}`}
      >
        {icon}
      </span>
      <span className="flex-1 font-semibold">{title}</span>
      <LiveDot tone={tone} />
    </div>
  );
}

export function ActiveTripBar() {
  return (
    <StatusBar
      tone="active"
      title="Trip in progress"
      icon={<Navigation className="size-5" />}
    />
  );
}

export function AvailableTripsBar({ count }: { count: number }) {
  return (
    <StatusBar
      tone="searching"
      title={`${count} ${count === 1 ? "trip" : "trips"} available`}
      icon={<Car className="size-5" />}
    />
  );
}
