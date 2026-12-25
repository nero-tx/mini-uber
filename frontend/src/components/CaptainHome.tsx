import { useCallback, useEffect, useState } from "react";
import { Check, LoaderCircle, Power } from "lucide-react";
import { button, TripCard } from "../components/TripCard";
import { useShareLocation } from "../hooks/useShareLocation";
import { useSocket } from "../hooks/useSocket";
import { tripsApi } from "../lib/api";
import type { Trip } from "../types/trip";
import { haversineDistance } from "../lib/utils";
import { ActiveTripBar, AvailableTripsBar, OfflineState, WaitingState } from "./DriverStatus";

export default function CaptainHome() {
  const [online, setOnline] = useState(false);
  const [current, setCurrent] = useState<Trip | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState<Trip["id"] | null>(null);

  const fail = (e: Error) => setError(e.message);
  const loadTrips = useCallback(() => {
    tripsApi.available().then(setTrips).catch(fail);
  }, []);
  useEffect(() => {
    tripsApi.current().then(setCurrent).catch(fail);
  }, []);

  const { connected, send } = useSocket(
    online,
    (event) => {
      if (event.type === "trip:new")
        setTrips((list) => [
          event.data,
          ...list.filter((t) => t.id !== event.data.id),
        ]);
      if (event.type === "trip:taken")
        setTrips((list) => list.filter((t) => t.id !== event.data.id));
    },
    loadTrips,
  );
  const { error: locationError, coords } = useShareLocation(
    online && connected,
    send,
  );

  const away = (t: Trip) =>
    coords
      ? haversineDistance(
          coords.latitude,
          coords.longitude,
          t.pickupLat,
          t.pickupLon,
        )
      : undefined;
  const nearestFirst = [...trips].sort(
    (a, b) => (away(a) ?? 0) - (away(b) ?? 0),
  );

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      fail(e as Error);
      loadTrips();
    }
    setBusy(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-slate-900">
          {current ? "Current trip" : "Available trips"}
        </h1>
        <button
          onClick={() => setOnline(!online)}
          className={`${button} ${online ? "bg-slate-900 text-white" : "bg-yellow-400 text-slate-900"}`}
        >
          <Power className="size-5" />
          {online ? "Go offline" : "Go online"}
        </button>
      </div>
      {(error || locationError) && (
        <p role="alert" className="text-sm text-red-600">
          {error || locationError}
        </p>
      )}

      {current ? (
        <>
          <ActiveTripBar />
          <TripCard trip={current} awayKm={away(current)}>
            <button
              disabled={busy}
              className={`${button} bg-emerald-700 text-white disabled:opacity-60`}
              onClick={() =>
                run(async () => {
                  await tripsApi.complete(current.id);
                  setCurrent(null);
                })
              }
            >
              {busy ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <Check className="size-5" />
              )}
              {busy ? "Completing…" : "Complete trip"}
            </button>
          </TripCard>
        </>
      ) : !online ? (
        <OfflineState />
      ) : trips.length === 0 ? (
        <WaitingState />
      ) : (
        <>
          <AvailableTripsBar count={trips.length} />
          <div className="grid gap-3 sm:grid-cols-2">
            {nearestFirst.map((trip) => {
              const accepting = busy && pendingId === trip.id;
              return (
                <TripCard key={trip.id} trip={trip} awayKm={away(trip)}>
                  <button
                    disabled={busy}
                    className={`${button} bg-yellow-400 text-slate-900 disabled:opacity-60`}
                    onClick={() => {
                      setPendingId(trip.id);
                      run(async () => {
                        setCurrent(await tripsApi.accept(trip.id));
                      });
                    }}
                  >
                    {accepting ? (
                      <LoaderCircle className="size-5 animate-spin" />
                    ) : (
                      <Check className="size-5" />
                    )}
                    {accepting ? "Accepting…" : "Accept trip"}
                  </button>
                </TripCard>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
