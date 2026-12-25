import { defineRelations } from "drizzle-orm";
import { users, drivers, trips } from "./schema";

export const relations = defineRelations({ users, drivers, trips }, (r) => ({
  // Users
  users: {
    driver: r.one.drivers({
      from: r.users.id,
      to: r.drivers.userId,
    }),

    trips: r.many.trips({
      from: r.users.id,
      to: r.trips.passengerId,
    }),
  },

  // Drivers
  drivers: {
    user: r.one.users({
      from: r.drivers.userId,
      to: r.users.id,
    }),

    trips: r.many.trips({
      from: r.drivers.id,
      to: r.trips.driverId,
    }),
  },

  // Trips
  trips: {
    passenger: r.one.users({
      from: r.trips.passengerId,
      to: r.users.id,
    }),

    driver: r.one.drivers({
      from: r.trips.driverId,
      to: r.drivers.id,
    }),
  },
}));
