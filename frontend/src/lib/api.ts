import type { LoginPayload, RegisterPayload, Session } from "../types/auth";
import type { CreateTripPayload, Trip } from "../types/trip";

const BASE = import.meta.env.VITE_API_URL ?? "/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      credentials: "include", // send and receive the session cookie
      headers: { "Content-Type": "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(
      "Can't reach the server. Check your connection and try again.",
      0,
    );
  }
  if (!res.ok) {
    const body = await res.json().catch(() => null);
    throw new ApiError(
      body?.message ?? `Request failed (${res.status})`,
      res.status,
    );
  }
  return (res.status === 204 ? undefined : await res.json()) as T;
}

const post = <T>(path: string, body?: unknown) =>
  request<T>(path, {
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });

export const authApi = {
  me: () => request<Session>("/auth/me"),
  login: (data: LoginPayload) => post<Session>("/auth/login", data),
  register: (data: RegisterPayload) => post<Session>("/auth/register", data),
  logout: () => post<void>("/auth/logout"),
};

export const tripsApi = {
  create: (data: CreateTripPayload) => post<Trip>("/trips", data),
  current: () => request<Trip | null>("/trips/current"),
  available: () => request<Trip[]>("/trips/available"),
  accept: (id: number) => post<Trip>(`/trips/${id}/accept`),
  cancel: (id: number) => post<Trip>(`/trips/${id}/cancel`),
  complete: (id: number) => post<Trip>(`/trips/${id}/complete`),
};
