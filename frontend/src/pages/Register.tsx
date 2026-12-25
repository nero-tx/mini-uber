import { useState } from "react";
import { Form, Link, useActionData, useNavigation } from "react-router";
import { buttonClass, Field } from "../components/Field";
import type { ActionData, Role } from "../types/auth";

type Coords = { latitude: number; longitude: number };

export default function Register() {
  const data = useActionData() as ActionData | undefined;
  const busy = useNavigation().state === "submitting";
  const errors = data?.fieldErrors;
  const [role, setRole] = useState<Role>("user");
  const [coords, setCoords] = useState<Coords | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  function locate() {
    if (!navigator.geolocation)
      return setGeoError("This browser doesn't support location.");
    setLocating(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setCoords({ latitude: coords.latitude, longitude: coords.longitude });
        setLocating(false);
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Location is blocked. Allow it in your browser settings, then try again."
            : "Couldn't get your location. Try again.",
        );
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  function chooseRole(next: Role) {
    setRole(next);
    if (next === "captain" && !coords) locate();
  }

  return (
    <Form method="post" className="space-y-2" noValidate>
      <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
      {data?.error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {data.error}
        </p>
      )}

      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1 text-sm font-medium text-slate-700">
          I want to
        </legend>
        {(["user", "captain"] as const).map((r) => (
          <label
            key={r}
            className="cursor-pointer rounded-lg border border-slate-300 p-3 text-center has-checked:border-sky-900 has-checked:bg-sky-900 has-checked:text-white has-focus-visible:ring-2 has-focus-visible:ring-yellow-400"
          >
            <input
              type="radio"
              name="role"
              value={r}
              checked={role === r}
              onChange={() => chooseRole(r)}
              className="sr-only"
            />
            {r === "user" ? "Ride as a user" : "Drive as a captain"}
          </label>
        ))}
      </fieldset>

      <Field
        label="Name"
        name="name"
        maxLength={100}
        autoComplete="name"
        error={errors?.name}
      />
      <Field
        label="Phone"
        name="phone"
        type="tel"
        inputMode="numeric"
        maxLength={11}
        minLength={11}
        autoComplete="tel"
        error={errors?.phone}
        pattern="^01[0125][0-9]{8}$"
        placeholder="01X XXXX XXXX"
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        error={errors?.password}
      />

      {role === "captain" && (
        <section className="space-y-3 border-t border-slate-200 pt-4">
          <h2 className="font-semibold text-slate-900">Driver info</h2>
          <div className="grid md:grid-cols-2 gap-2">
            <Field
              label="Vehicle model"
              name="vehicleModel"
              maxLength={100}
              placeholder="Hyundai Elantra 2020"
              error={errors?.vehicleModel}
            />
            <Field
              label="Plate number"
              name="vehiclePlate"
              maxLength={20}
              error={errors?.vehiclePlate}
            />
          </div>
          <div>
            <button
              type="button"
              onClick={locate}
              disabled={locating}
              className="rounded-lg border border-sky-900 px-4 py-2 text-sm font-medium text-sky-900 disabled:opacity-60"
            >
              {locating
                ? "Finding you…"
                : coords
                  ? "Update location"
                  : "Share my location"}
            </button>
            {coords && (
              <p className="mt-2 text-sm text-emerald-700">
                Location set: {coords.latitude.toFixed(5)},{" "}
                {coords.longitude.toFixed(5)}
              </p>
            )}
            {(geoError || (!coords && errors?.location)) && (
              <p role="alert" className="mt-2 text-sm text-red-600">
                {geoError || errors?.location}
              </p>
            )}
          </div>
          <input type="hidden" name="latitude" value={coords?.latitude ?? ""} />
          <input
            type="hidden"
            name="longitude"
            value={coords?.longitude ?? ""}
          />
        </section>
      )}

      <button className={buttonClass} disabled={busy || locating}>
        {busy ? "Creating account…" : "Create account"}
      </button>
      <p className="text-center text-sm text-slate-600">
        Have an account?{" "}
        <Link to="/login" className="font-medium text-sky-800 underline">
          Log in
        </Link>
      </p>
    </Form>
  );
}
