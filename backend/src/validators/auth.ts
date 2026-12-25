import { z } from "zod";

const phone = z
  .string()
  .regex(/^01[0125]\d{8}$/, "Enter a valid 11-digit mobile number");
const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long");
const name = z.string().trim().min(1, "Enter your name").max(100);

export const loginSchema = z.object({ phone, password });

export const registerSchema = z.discriminatedUnion("role", [
  z.object({ role: z.literal("user"), name, phone, password }),
  z.object({
    role: z.literal("captain"),
    name,
    phone,
    password,
    driver: z.object({
      vehicleModel: z
        .string()
        .trim()
        .min(1, "Enter your vehicle model")
        .max(100),
      vehiclePlate: z.string().trim().min(1, "Enter your plate number").max(20),
      latitude: z.number().min(-90).max(90),
      longitude: z.number().min(-180).max(180),
    }),
  }),
]);

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
