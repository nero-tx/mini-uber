export type Role = "user" | "captain";

export interface User {
  id: number;
  name: string;
  phone: string;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Driver {
  id: number;
  userId: number;
  vehicleModel: string | null;
  vehiclePlate: string | null;
  isAvailable: number;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
}

export interface Session {
  user: User;
  driver?: Driver | null;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

interface BaseRegister extends LoginPayload {
  name: string;
}

export type RegisterPayload =
  | (BaseRegister & { role: "user" })
  | (BaseRegister & {
      role: "captain";
      driver: {
        vehicleModel: string;
        vehiclePlate: string;
        latitude: number;
        longitude: number;
      };
    });

export type FieldErrors = Partial<
  Record<
    | "name"
    | "phone"
    | "password"
    | "vehicleModel"
    | "vehiclePlate"
    | "location",
    string
  >
>;

export interface ActionData {
  error?: string;
  fieldErrors?: FieldErrors;
}
