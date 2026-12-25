import { useEffect, useState } from "react";

// Watches the GPS and sends the latest position every 5 seconds
export function useShareLocation(
  active: boolean,
  send: (message: object) => void,
) {
  const [error, setError] = useState("");
  const [coords, setCoords] = useState<GeolocationCoordinates | null>(null);

  useEffect(() => {
    if (!active) return;
    if (!navigator.geolocation)
      return setError("This browser doesn't support location.");
    let latest: GeolocationCoordinates | null = null;

    const push = () => {
      if (latest)
        send({
          type: "captain:location",
          latitude: latest.latitude,
          longitude: latest.longitude,
        });
    };
    const watch = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const first = !latest;
        latest = coords;
        setCoords(coords);
        setError("");
        if (first) push();
      },
      () =>
        setError(
          "Can't read your location. Allow location access to receive trips.",
        ),
      { enableHighAccuracy: true },
    );
    const timer = setInterval(push, 5000);

    return () => {
      navigator.geolocation.clearWatch(watch);
      clearInterval(timer);
    };
  }, [active, send]);

  return { error, coords };
}
