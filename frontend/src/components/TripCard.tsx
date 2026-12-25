import type { ReactNode } from "react";
import { Car, Flag, MapPin, Navigation, Phone, User } from "lucide-react";
import type { Trip, TripStatus } from "../types/trip";
import { formatDistance, haversineDistance } from "../lib/utils";

export const button =
  "flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2 font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-sky-900 disabled:opacity-50 sm:w-auto";

const colors: Record<TripStatus, string> = {
  pending: "bg-amber-100 text-amber-900",
  accepted: "bg-emerald-100 text-emerald-900",
  completed: "bg-slate-100 text-slate-700",
  cancelled: "bg-red-100 text-red-800",
};

const point = (lat: number, lon: number) =>
  `${lat.toFixed(5)}, ${lon.toFixed(5)}`;

interface Props {
  trip: Trip;
  awayKm?: number; // captain to pickup
  children?: ReactNode;
}

export function TripCard({ trip, awayKm, children }: Props) {
  const person = trip.captain ?? trip.passenger;
  const length = haversineDistance(
    trip.pickupLat,
    trip.pickupLon,
    trip.destinationLat,
    trip.destinationLon,
  );
  const route = `https://www.google.com/maps/dir/?api=1&origin=${trip.pickupLat},${trip.pickupLon}&destination=${trip.destinationLat},${trip.destinationLon}`;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-slate-700">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-slate-900">Trip #{trip.id}</h3>
          <p className="text-sm text-slate-500">
            {formatDistance(length)} trip
            {awayKm !== undefined && `, pickup ${formatDistance(awayKm)} away`}
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-sm font-medium capitalize ${colors[trip.status]}`}
        >
          {trip.status}
        </span>
      </div>

      <div className="space-y-3 text-sm">
        <p className="flex items-center gap-3">
          <MapPin className="size-5 text-emerald-600" />
          {point(trip.pickupLat, trip.pickupLon)}
        </p>
        <p className="flex items-center gap-3">
          <Flag className="size-5 text-red-600" />
          {point(trip.destinationLat, trip.destinationLon)}
        </p>
      </div>

      {person ? (
        <div className="space-y-3 rounded-xl bg-slate-50 p-3">
          <p className="flex items-center gap-3 font-semibold text-slate-900">
            <User className="size-5" />
            {person.name}
          </p>
          {trip.captain && (
            <p className="flex items-center gap-3 text-sm">
              <Car className="size-5" />
              {trip.captain.vehicleModel}, {trip.captain.vehiclePlate}
            </p>
          )}
          <a
            href={`tel:${person.phone}`}
            className={`${button} bg-emerald-700 text-white hover:bg-emerald-800 sm:w-full`}
          >
            <Phone className="size-5" />
            Call {person.phone}
          </a>
        </div>
      ) : (
        trip.passengerName && (
          <p className="flex items-center gap-3 text-sm">
            <User className="size-5" />
            {trip.passengerName}
          </p>
        )
      )}

      <a
        href={route}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-sm font-medium text-sky-900 underline"
      >
        <Navigation className="size-4" />
        View route
      </a>
      {children}
    </article>
  );
}
