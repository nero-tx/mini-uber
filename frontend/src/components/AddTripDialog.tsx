import { useEffect, useRef, useState } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  useMap,
  useMapEvents,
  ZoomControl,
} from "react-leaflet";
import L from "leaflet";
import { leafletLayer } from "protomaps-leaflet";
import { PMTiles } from "pmtiles";
import { Flag, LoaderCircle, LocateFixed, MapPin, X } from "lucide-react";
import "leaflet/dist/leaflet.css";
import { useLocation } from "../hooks/useLocation";
import { tripsApi } from "../lib/api";
import type { Trip } from "../types/trip";

interface Props {
  onClose: () => void;
  onCreated: (trip: Trip) => void;
}

type Point = { lat: number; lng: number };
type Target = "pickup" | "destination";

// alexandria or egypt
// ignored egypt for now because it so big, and github refuse to upload it
const MAP_FILE = "/alexandria.pmtiles"; // Local map file
const ALEXANDRIA: Point = { lat: 31.2001, lng: 29.9187 };

function pinIcon(fill: string, stroke: string) {
  return L.divIcon({
    className: "",
    iconSize: [40, 40],
    iconAnchor: [20, 37],
    html: `<svg viewBox="0 0 24 24" width="40" height="40" fill="${fill}" stroke="${stroke}" stroke-width="2"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3" fill="white"/></svg>`,
  });
}

function OfflineTiles({ onError }: { onError: (message: string) => void }) {
  const map = useMap();

  useEffect(() => {
    let cancelled = false;
    let layer: L.Layer | undefined;
    const archive = new PMTiles(MAP_FILE);

    archive
      .getHeader()
      .then(() => {
        if (cancelled) return;
        layer = leafletLayer({
          url: archive,
          flavor: "light",
          lang: "en",
        }) as unknown as L.Layer;
        layer.addTo(map);
      })
      .catch((err) => {
        console.error(err);
        if (!cancelled)
          onError(`Couldn't read the map file at public${MAP_FILE}.`);
      });

    return () => {
      cancelled = true;
      layer?.remove();
    };
  }, [map, onError]);

  return null;
}

function MapEvents({
  focus,
  onPick,
}: {
  focus: Point | null;
  onPick: (point: Point) => void;
}) {
  const map = useMapEvents({ click: (e) => onPick(e.latlng.wrap()) });

  // the dialog is hidden when the map is created, so watch for size changes
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (focus) map.setView([focus.lat, focus.lng], 15);
  }, [map, focus]);

  return null;
}

const TARGETS = {
  pickup: {
    label: "Pickup",
    Icon: MapPin,
    text: "text-emerald-600",
    pin: pinIcon("#10b981", "#064e3b"),
  },
  destination: {
    label: "Destination",
    Icon: Flag,
    text: "text-red-600",
    pin: pinIcon("#ef4444", "#7f1d1d"),
  },
} as const;

export function AddTripDialog({ onClose, onCreated }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // true when the user presses "My location", false for the default on open
  const replacePickup = useRef(false);
  const {
    location,
    loading: locating,
    error: locationError,
    getLocation,
  } = useLocation();

  const [pickup, setPickup] = useState<Point | null>(null);
  const [destination, setDestination] = useState<Point | null>(null);
  const [active, setActive] = useState<Target>("destination");
  const [focus, setFocus] = useState<Point | null>(null);
  const [mapError, setMapError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    getLocation();
    // run once on open
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!location) return;
    const here = { lat: location.latitude, lng: location.longitude };
    const replace = replacePickup.current;
    setPickup((current) => (replace ? here : (current ?? here)));
    setFocus(here);
    setActive("destination");
  }, [location]);

  useEffect(() => {
    if (locationError) setActive("pickup");
  }, [locationError]);

  function place(target: Target, point: Point) {
    setSaveError("");
    if (target === "pickup") {
      setPickup(point);
      setActive("destination");
    } else {
      setDestination(point);
    }
  }

  async function confirm() {
    if (!pickup || !destination) return;
    setSaving(true);
    setSaveError("");
    try {
      const trip = await tripsApi.create({
        pickupLat: pickup.lat,
        pickupLon: pickup.lng,
        destinationLat: destination.lat,
        destinationLon: destination.lng,
      });
      onCreated(trip);
      dialogRef.current?.close();
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Couldn't request the trip.",
      );
      setSaving(false);
    }
  }

  const error =
    saveError ||
    mapError ||
    (locationError
      ? pickup
        ? "Couldn't get your location."
        : "Couldn't get your location. Tap the map to set your pickup."
      : "");

  const points = { pickup, destination };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="add-trip-title"
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-white p-0 backdrop:bg-sky-950/60 open:flex sm:m-auto sm:h-[min(44rem,90dvh)] sm:max-w-2xl sm:rounded-2xl"
    >
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <h2 id="add-trip-title" className="text-lg font-bold text-slate-900">
          Where to?
        </h2>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="rounded-full p-2 text-slate-600 hover:bg-slate-100"
        >
          <X className="size-5" />
        </button>
      </header>

      <div className="relative isolate min-h-64 flex-1">
        <MapContainer
          center={ALEXANDRIA}
          zoom={12}
          maxZoom={19}
          zoomControl={false}
          style={{ position: "absolute", inset: 0, cursor: "crosshair" }}
        >
          <OfflineTiles onError={setMapError} />
          <MapEvents focus={focus} onPick={(point) => place(active, point)} />
          <ZoomControl position="topright" />

          {pickup && destination && (
            <Polyline
              positions={[pickup, destination]}
              pathOptions={{ color: "#0c4a6e", weight: 3, dashArray: "6 6" }}
            />
          )}

          {(["pickup", "destination"] as const).map((target) => {
            const point = points[target];
            return (
              point && (
                <Marker
                  key={target}
                  position={point}
                  icon={TARGETS[target].pin}
                  draggable
                  eventHandlers={{
                    dragend: (e) =>
                      place(target, (e.target as L.Marker).getLatLng().wrap()),
                  }}
                />
              )
            );
          })}
        </MapContainer>

        <button
          type="button"
          onClick={() => {
            replacePickup.current = true;
            getLocation();
          }}
          disabled={locating}
          className="absolute bottom-8 right-3 z-1000 flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-sky-900 shadow-md disabled:opacity-70"
        >
          {locating ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <LocateFixed className="size-4" />
          )}
          My location
        </button>
      </div>

      <footer className="space-y-2 border-t border-slate-200 p-4">
        {(["pickup", "destination"] as const).map((target) => {
          const { label, Icon, text } = TARGETS[target];
          const point = points[target];
          return (
            <button
              key={target}
              type="button"
              onClick={() => {
                setActive(target);
                if (point) setFocus({ ...point });
              }}
              aria-pressed={active === target}
              className="flex w-full items-center gap-3 rounded-xl border-2 border-slate-200 p-3 text-left aria-pressed:border-sky-900 aria-pressed:bg-sky-50"
            >
              <Icon aria-hidden className={`size-5 ${text}`} />
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">
                  {label}
                </span>
                <span className="block truncate text-sm text-slate-500">
                  {point
                    ? `${point.lat.toFixed(5)}, ${point.lng.toFixed(5)}`
                    : "Tap the map to choose"}
                </span>
              </span>
            </button>
          );
        })}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={confirm}
          disabled={!pickup || !destination || saving}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-yellow-400 py-3 font-semibold text-slate-900 hover:bg-yellow-300 disabled:opacity-50"
        >
          {saving && <LoaderCircle className="size-4 animate-spin" />}
          {saving ? "Requesting…" : "Request trip"}
        </button>
      </footer>
    </dialog>
  );
}
