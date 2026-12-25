import { eq } from "drizzle-orm";
import { db } from "../db";
import { drivers, users } from "../db/schema";

export interface LiveCaptain {
  userId: number;
  driverId: number;
  name: string;
  vehicleModel: string | null;
  vehiclePlate: string | null;
  isAvailable: boolean;
  latitude: number | null;
  longitude: number | null;
  seenAt: number;
  dirty: boolean;
}

const STALE_AFTER = 15_000; // three missed updates
const captains = new Map<number, LiveCaptain>();

export async function loadCaptain(userId: number) {
  const [row] = await db
    .select({ driver: drivers, name: users.name })
    .from(drivers)
    .innerJoin(users, eq(users.id, drivers.userId))
    .where(eq(drivers.userId, userId))
    .limit(1);
  if (!row) return null;

  const { driver, name } = row;
  return {
    userId,
    driverId: driver.id,
    name,
    vehicleModel: driver.vehicleModel,
    vehiclePlate: driver.vehiclePlate,
    isAvailable: driver.isAvailable === 1,
    latitude: driver.latitude,
    longitude: driver.longitude,
    seenAt: 0,
    dirty: false,
  } satisfies LiveCaptain;
}

export function addCaptain(captain: LiveCaptain) {
  if (!captains.has(captain.userId)) captains.set(captain.userId, captain);
}

export function setLocation(
  userId: number,
  latitude: number,
  longitude: number,
) {
  const captain = captains.get(userId);
  if (captain)
    Object.assign(captain, {
      latitude,
      longitude,
      seenAt: Date.now(),
      dirty: true,
    });
}

export function getAvailableCaptains() {
  const now = Date.now();
  return [...captains.values()]
    .filter((c) => c.isAvailable && now - c.seenAt < STALE_AFTER)
    .map(
      ({
        driverId,
        name,
        vehicleModel,
        vehiclePlate,
        latitude,
        longitude,
      }) => ({
        driverId,
        name,
        vehicleModel,
        vehiclePlate,
        latitude,
        longitude,
      }),
    );
}

async function save(captain: LiveCaptain) {
  if (!captain.dirty) return;
  captain.dirty = false;
  try {
    await db
      .update(drivers)
      .set({ latitude: captain.latitude, longitude: captain.longitude })
      .where(eq(drivers.id, captain.driverId));
  } catch (error) {
    captain.dirty = true; // retry on the next tick
    console.error("Couldn't save captain location:", error);
  }
}

export const flushLocations = () =>
  Promise.all([...captains.values()].map(save));

export async function removeCaptain(userId: number) {
  const captain = captains.get(userId);
  captains.delete(userId);
  if (captain) await save(captain);
}

export function setAvailability(userId: number, isAvailable: boolean) {
  const captain = captains.get(userId);
  if (captain) captain.isAvailable = isAvailable;
}