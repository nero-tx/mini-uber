export type TripStatus = "pending" | "accepted" | "completed" | "cancelled";

export interface Person {
  name: string;
  phone: string;
}

export interface Trip {
  id: number;
  passengerId: number;
  driverId: number | null;
  pickupLat: number;
  pickupLon: number;
  destinationLat: number;
  destinationLon: number;
  status: TripStatus;
  createdAt: string;
  updatedAt: string;
  passengerName?: string;
  passenger?: Person;
  captain?: Person & {
    vehicleModel: string | null;
    vehiclePlate: string | null;
  };
}

export type CreateTripPayload = Pick<
  Trip,
  "pickupLat" | "pickupLon" | "destinationLat" | "destinationLon"
>;

export interface AvailableCaptain {
  driverId: number;
  name: string;
  vehicleModel: string | null;
  vehiclePlate: string | null;
  latitude: number;
  longitude: number;
}

export type SocketEvent =
  | { type: "captains:available"; data: AvailableCaptain[] }
  | { type: "trip:new"; data: Trip }
  | { type: "trip:taken"; data: { id: number } }
  | { type: "trip:updated"; data: Trip }
  | { type: "error"; data: { message: string } };
