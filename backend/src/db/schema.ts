import {
  pgTable,
  pgEnum,
  serial,
  varchar,
  text,
  timestamp,
  integer,
  doublePrecision,
} from "drizzle-orm/pg-core";

// Enums
export const userRoleEnum = pgEnum("user_role", ["user", "captain"]);

export const tripStatusEnum = pgEnum("trip_status", [
  "pending",
  "accepted",
  "in_progress",
  "completed",
  "cancelled",
]);

// Users
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  phone: varchar("phone", { length: 11 }).notNull().unique(),
  password: text("password").notNull(),
  role: userRoleEnum("role").notNull().default("user"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

// Drivers
export const drivers = pgTable("drivers", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),

  vehicleModel: varchar("vehicle_model", { length: 100 }),
  vehiclePlate: varchar("vehicle_plate", { length: 20 }).unique(),
  isAvailable: integer("is_available").notNull().default(1),

  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),

  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Trips
export const trips = pgTable("trips", {
  id: serial("id").primaryKey(),

  passengerId: integer("passenger_id")
    .notNull()
    .references(() => users.id, { onDelete: "restrict" }),

  driverId: integer("driver_id").references(() => drivers.id, {
    onDelete: "set null",
  }),

  // Pickup location
  pickupLat: doublePrecision("pickup_lat").notNull(),
  pickupLon: doublePrecision("pickup_lon").notNull(),

  // Destination location
  destinationLat: doublePrecision("destination_lat").notNull(),
  destinationLon: doublePrecision("destination_lon").notNull(),

  status: tripStatusEnum("status").notNull().default("pending"),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});


// Inferred Types
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Driver = typeof drivers.$inferSelect;
export type NewDriver = typeof drivers.$inferInsert;

export type Trip = typeof trips.$inferSelect;
export type NewTrip = typeof trips.$inferInsert;
