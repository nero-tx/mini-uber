import { eq } from "drizzle-orm";
import { drivers, users } from "../db/schema";
import bcrypt from "bcryptjs";
import { db } from "../db";
import { HttpError } from "../utils/httpError";
import { LoginInput, RegisterInput } from "../validators/auth";

// Compared against when the phone doesn't exist, so both cases take similar time.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", 12);

type UserRow = typeof users.$inferSelect;
type DriverRow = typeof drivers.$inferSelect;

function toSession(user: UserRow, driver: DriverRow | null = null) {
  const { password: _, ...safeUser } = user;
  return { user: safeUser, driver };
}

async function findDriver(userId: number) {
  const [driver] = await db
    .select()
    .from(drivers)
    .where(eq(drivers.userId, userId))
    .limit(1);
  return driver ?? null;
}

export async function register(input: RegisterInput) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  try {
    return await db.transaction(async (tx) => {
      const [user] = await tx
        .insert(users)
        .values({
          name: input.name,
          phone: input.phone,
          password: passwordHash,
          role: input.role,
        })
        .returning();

      if (input.role !== "captain") return toSession(user);

      const [driver] = await tx
        .insert(drivers)
        .values({ userId: user.id, ...input.driver })
        .returning();

      return toSession(user, driver);
    });
  } catch (error: any) {
    const cause = error?.cause ?? error;
    if (cause?.code === "23505") {
      const isPlate = String(cause.constraint).includes("plate");
      throw new HttpError(
        409,
        `This ${isPlate ? "plate number" : "phone number"} is already registered`,
      );
    }
    throw error;
  }
}

export async function login({ phone, password }: LoginInput) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.phone, phone))
    .limit(1);
  const valid = await bcrypt.compare(password, user?.password ?? DUMMY_HASH);
  if (!user || !valid)
    throw new HttpError(401, "Wrong phone number or password");

  return toSession(
    user,
    user.role === "captain" ? await findDriver(user.id) : null,
  );
}

export async function getSession(userId: number) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  if (!user) throw new HttpError(401, "Not authenticated");

  return toSession(
    user,
    user.role === "captain" ? await findDriver(user.id) : null,
  );
}
