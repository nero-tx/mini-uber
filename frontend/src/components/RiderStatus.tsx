import {
  CarFront,
  CircleCheck,
  MapPin,
  Navigation,
  Radar,
  TriangleAlert,
  WifiOff,
} from "lucide-react";
import { EmptyState, StatusBar } from "./DriverStatus";

export function TripLoading() {
  return (
    <div
      role="status"
      className="space-y-3 rounded-2xl bg-sky-50 p-6 motion-safe:animate-pulse"
    >
      <span className="sr-only">Loading your trip…</span>
      <div className="h-5 w-1/3 rounded bg-sky-200" />
      <div className="h-4 w-2/3 rounded bg-sky-200" />
      <div className="h-12 rounded-xl bg-sky-200" />
    </div>
  );
}

export function NoTripState() {
  return (
    <EmptyState
      tone="offline"
      label="No active trip"
      title="Where to?"
      text="Tap “Add trip” to choose your pickup and destination."
      icon={<MapPin className="size-8" />}
    />
  );
}

export function TripCompleteState() {
  return (
    <EmptyState
      tone="active"
      label="Completed"
      title="You've arrived"
      text="Your trip is complete. Thanks for riding."
      icon={<CircleCheck className="size-8" />}
    />
  );
}

export function PendingBar() {
  return (
    <StatusBar
      tone="searching"
      title="Finding your captain…"
      icon={<Radar className="size-5" />}
    />
  );
}

export function AcceptedBar() {
  return (
    <StatusBar
      tone="active"
      title="A captain accepted your trip"
      icon={<Navigation className="size-5" />}
    />
  );
}

export function ReconnectingNotice() {
  return (
    <p
      role="status"
      className="flex items-center gap-2 rounded-xl bg-amber-100 px-4 py-3 text-sm font-medium text-amber-900"
    >
      <WifiOff aria-hidden className="size-4" />
      Reconnecting to live updates…
    </p>
  );
}

export function ErrorNotice({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      <TriangleAlert aria-hidden className="size-4 shrink-0" />
      <span className="flex-1">{message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="font-semibold underline"
      >
        Retry
      </button>
    </div>
  );
}

export function NoCaptains() {
  return (
    <p className="flex flex-col items-center gap-2 rounded-2xl bg-sky-50 p-6 text-center text-sm text-slate-600">
      <CarFront aria-hidden className="size-6 text-sky-900" />
      No captains available right now. This list updates live.
    </p>
  );
}
