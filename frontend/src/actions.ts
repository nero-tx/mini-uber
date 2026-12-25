import { redirect, type ActionFunctionArgs } from "react-router";
import type {
  ActionData,
  FieldErrors,
  RegisterPayload,
  Session,
} from "./types/auth";
import { authApi } from "./lib/api";

type SetSession = (session: Session) => void;

const PHONE = /^01[0125]\d{8}$/;
const text = (form: FormData, key: string) =>
  String(form.get(key) ?? "").trim();

async function submit(call: () => Promise<Session>, setSession: SetSession) {
  try {
    setSession(await call());
    return redirect("/");
  } catch (e) {
    return {
      error: e instanceof Error ? e.message : "Something went wrong",
    } satisfies ActionData;
  }
}

function validate(phone: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!PHONE.test(phone))
    errors.phone = "Enter an 11-digit mobile number, like 01012345678";
  if (password.length < 8)
    errors.password = "Password must be at least 8 characters";
  return errors;
}

export const loginAction =
  (setSession: SetSession) =>
  async ({ request }: ActionFunctionArgs) => {
    const form = await request.formData();
    const phone = text(form, "phone");
    const password = String(form.get("password") ?? "");
    const fieldErrors = validate(phone, password);
    if (Object.keys(fieldErrors).length)
      return { fieldErrors } satisfies ActionData;
    return submit(() => authApi.login({ phone, password }), setSession);
  };

export const registerAction =
  (setSession: SetSession) =>
  async ({ request }: ActionFunctionArgs) => {
    const form = await request.formData();
    const base = {
      name: text(form, "name"),
      phone: text(form, "phone"),
      password: String(form.get("password") ?? ""),
    };
    const fieldErrors = validate(base.phone, base.password);
    if (!base.name) fieldErrors.name = "Enter your name";

    let payload: RegisterPayload = { ...base, role: "user" };
    if (form.get("role") === "captain") {
      const vehicleModel = text(form, "vehicleModel");
      const vehiclePlate = text(form, "vehiclePlate");
      const lat = text(form, "latitude");
      const lng = text(form, "longitude");
      if (!vehicleModel) fieldErrors.vehicleModel = "Enter your vehicle model";
      if (!vehiclePlate) fieldErrors.vehiclePlate = "Enter your plate number";
      if (!lat || !lng)
        fieldErrors.location = "Share your location to register as a captain";
      payload = {
        ...base,
        role: "captain",
        driver: {
          vehicleModel,
          vehiclePlate,
          latitude: Number(lat),
          longitude: Number(lng),
        },
      };
    }

    if (Object.keys(fieldErrors).length)
      return { fieldErrors } satisfies ActionData;
    return submit(() => authApi.register(payload), setSession);
  };
