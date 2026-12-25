import { useCallback, useEffect, useState } from "react";
import { Car, LoaderCircle, Plus, X } from "lucide-react";
import { AddTripDialog } from "../components/AddTripDialog";
import { button, TripCard } from "../components/TripCard";
import {
  AcceptedBar,
  ErrorNotice,
  NoCaptains,
  NoTripState,
  PendingBar,
  ReconnectingNotice,
  TripCompleteState,
  TripLoading,
} from "../components/RiderStatus";
import { useLocation } from "../hooks/useLocation";
import { useSocket } from "../hooks/useSocket";
import { tripsApi } from "../lib/api";
import type { AvailableCaptain, Trip } from "../types/trip";
import { formatDistance, haversineDistance } from "../lib/utils";

export default function UserHome() {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [captains, setCaptains] = useState<AvailableCaptain[]>([]);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(() => {
    tripsApi
      .current()
      .then(setTrip)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  useEffect(load, [load]);

  const { location, getLocation } = useLocation();
  useEffect(getLocation, [getLocation]);

  const { connected } = useSocket(
    true,
    (event) => {
      if (event.type === "captains:available") setCaptains(event.data);
      if (event.type === "trip:updated")
        setTrip(event.data.status === "completed" ? null : event.data);
      if (event.type === "trip:updated" && event.data.status === "completed")
        setCompleted(true);
    },
    load,
  );

  const active = trip?.status === "pending" || trip?.status === "accepted";

  // Measure from the pickup point if there is a trip, otherwise from where the user is
  const origin = trip
    ? { latitude: trip.pickupLat, longitude: trip.pickupLon }
    : location;
  const nearby = captains
    .map((c) => ({
      ...c,
      km: origin
        ? haversineDistance(
            origin.latitude,
            origin.longitude,
            c.latitude,
            c.longitude,
          )
        : null,
    }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));

  async function cancel(id: number) {
    setCancelling(true);
    setError("");
    try {
      await tripsApi.cancel(id);
      setTrip(null);
    } catch (e) {
      setError((e as Error).message);
      load();
    } finally {
      setCancelling(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Your trip</h1>
        <button
          onClick={() => {
            setError("");
            setCompleted(false);
            setOpen(true);
          }}
          disabled={active || loading}
          className={`${button} bg-yellow-400 text-slate-900 disabled:opacity-50`}
        >
          <Plus className="size-5" />
          Add trip
        </button>
      </div>
      {!connected && <ReconnectingNotice />}
      {error && (
        <ErrorNotice
          message={error}
          onRetry={() => {
            setError("");
            load();
          }}
        />
      )}

      {loading ? (
        <TripLoading />
      ) : trip ? (
        <div>
          {trip.status === "pending" && <PendingBar />}
          {trip.status === "accepted" && <AcceptedBar />}
          <TripCard trip={trip}>
            {trip.status === "pending" && (
              <button
                disabled={cancelling}
                onClick={() => cancel(trip.id)}
                className={`${button} border border-red-600 text-red-700 disabled:opacity-60`}
              >
                {cancelling ? (
                  <LoaderCircle className="size-5 animate-spin" />
                ) : (
                  <X className="size-5" />
                )}
                {cancelling ? "Cancelling…" : "Cancel trip"}
              </button>
            )}
          </TripCard>
        </div>
      ) : completed ? (
        <TripCompleteState />
      ) : (
        <NoTripState />
      )}

      <section className="space-y-2">
        <h2 className="font-bold text-slate-900">
          Available captains ({captains.length})
        </h2>
        {captains.length === 0 && <NoCaptains />}
        <ul className="grid gap-3 sm:grid-cols-2">
          {nearby.map((c, i) => (
            <li
              key={c.driverId}
              className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <span className="rounded-full bg-yellow-100 p-2">
                <Car className="size-5 text-slate-900" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold text-slate-900">
                  {c.name}
                </span>
                <span className="block truncate text-sm text-slate-500">
                  {c.vehicleModel}
                </span>
              </span>
              {c.km !== null && (
                <span className="text-right text-sm font-medium text-slate-900">
                  {formatDistance(c.km)}
                  {i === 0 && (
                    <span className="block text-emerald-700">Nearest</span>
                  )}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {open && (
        <AddTripDialog onClose={() => setOpen(false)} onCreated={setTrip} />
      )}
    </div>
  );
}
