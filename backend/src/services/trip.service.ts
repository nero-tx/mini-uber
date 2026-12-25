import { and, desc, eq, getTableColumns, inArray } from "drizzle-orm";
import { db } from "../db";
import { drivers, trips, users } from "../db/schema";
import { sendToRole, sendToUser } from "../utils/socket.clients";
import { HttpError } from "../utils/httpError";
import { getAvailableCaptains, setAvailability } from "../utils/location.store";

export type NewTrip = Pick<
  typeof trips.$inferInsert,
  "pickupLat" | "pickupLon" | "destinationLat" | "destinationLon"
>;

export async function createTrip(passengerId: number, input: NewTrip) {
  const [active] = await db
    .select({ id: trips.id })
    .from(trips)
    .where(
      and(
        eq(trips.passengerId, passengerId),
        inArray(trips.status, ["pending", "accepted"]),
      ),
    )
    .limit(1);
  if (active) throw new HttpError(409, "You already have an active trip");

  const [trip] = await db
    .insert(trips)
    .values({ ...input, passengerId })
    .returning();
  const [passenger] = await db
    .select({ name: users.name })
    .from(users)
    .where(eq(users.id, passengerId));

  // Broadcast only after the row is saved. No phone number until a captain accepts.
  sendToRole("captain", "trip:new", { ...trip, passengerName: passenger.name });
  sendToUser(passengerId, "captains:available", getAvailableCaptains());

  return trip;
}

export function listPendingTrips() {
  return db
    .select({ ...getTableColumns(trips), passengerName: users.name })
    .from(trips)
    .innerJoin(users, eq(users.id, trips.passengerId))
    .where(eq(trips.status, "pending"))
    .orderBy(desc(trips.createdAt));
}

export async function acceptTrip(userId: number, tripId: number) {
  const result = await db.transaction(async (tx) => {
    // Both updates are conditional, so two requests can't win the same trip or captain
    const [driver] = await tx
      .update(drivers)
      .set({ isAvailable: 0 })
      .where(and(eq(drivers.userId, userId), eq(drivers.isAvailable, 1)))
      .returning();
    if (!driver) throw new HttpError(409, "Finish your current trip first");

    const [trip] = await tx
      .update(trips)
      .set({ status: "accepted", driverId: driver.id })
      .where(and(eq(trips.id, tripId), eq(trips.status, "pending")))
      .returning();
    if (!trip) throw new HttpError(409, "This trip is no longer available"); // rolls back

    return { trip, driver };
  });

  const { trip, driver } = result;
  const [captain] = await db
    .select({ name: users.name, phone: users.phone })
    .from(users)
    .where(eq(users.id, userId));
  const [passenger] = await db
    .select({ name: users.name, phone: users.phone })
    .from(users)
    .where(eq(users.id, trip.passengerId));

  setAvailability(userId, false);
  sendToRole("captain", "trip:taken", { id: trip.id });
  sendToUser(trip.passengerId, "trip:updated", {
    ...trip,
    captain: {
      ...captain,
      vehicleModel: driver.vehicleModel,
      vehiclePlate: driver.vehiclePlate,
    },
  });

  return { ...trip, passenger };
}

export async function cancelTrip(passengerId: number, tripId: number) {
  const [trip] = await db
    .update(trips)
    .set({ status: "cancelled" })
    .where(
      and(
        eq(trips.id, tripId),
        eq(trips.passengerId, passengerId),
        eq(trips.status, "pending"),
      ),
    )
    .returning();
  if (!trip)
    throw new HttpError(409, "Only your pending trip can be cancelled");

  sendToRole("captain", "trip:taken", { id: trip.id });
  return trip;
}

export async function completeTrip(userId: number, tripId: number) {
  const trip = await db.transaction(async (tx) => {
    const [driver] = await tx
      .select()
      .from(drivers)
      .where(eq(drivers.userId, userId));
    if (!driver) throw new HttpError(404, "Captain not found");

    const [updated] = await tx
      .update(trips)
      .set({ status: "completed" })
      .where(
        and(
          eq(trips.id, tripId),
          eq(trips.driverId, driver.id),
          eq(trips.status, "accepted"),
        ),
      )
      .returning();
    if (!updated) throw new HttpError(409, "This trip can't be completed");

    await tx
      .update(drivers)
      .set({ isAvailable: 1 })
      .where(eq(drivers.id, driver.id));
    return updated;
  });

  setAvailability(userId, true);
  sendToUser(trip.passengerId, "trip:updated", trip);
  return trip;
}

const person = (id: number) =>
  db
    .select({ name: users.name, phone: users.phone })
    .from(users)
    .where(eq(users.id, id))
    .then((rows) => rows[0]);

export async function getCurrentTrip(userId: number, role: string) {
  if (role === "captain") {
    const [trip] = await db
      .select(getTableColumns(trips))
      .from(trips)
      .innerJoin(drivers, eq(drivers.id, trips.driverId))
      .where(and(eq(drivers.userId, userId), eq(trips.status, "accepted")))
      .limit(1);
    return trip ? { ...trip, passenger: await person(trip.passengerId) } : null;
  }

  const [trip] = await db
    .select()
    .from(trips)
    .where(
      and(
        eq(trips.passengerId, userId),
        inArray(trips.status, ["pending", "accepted"]),
      ),
    )
    .limit(1);
  if (!trip) return null;
  if (!trip.driverId) return trip;

  const [captain] = await db
    .select({
      name: users.name,
      phone: users.phone,
      vehicleModel: drivers.vehicleModel,
      vehiclePlate: drivers.vehiclePlate,
    })
    .from(drivers)
    .innerJoin(users, eq(users.id, drivers.userId))
    .where(eq(drivers.id, trip.driverId));

  return { ...trip, captain };
}
