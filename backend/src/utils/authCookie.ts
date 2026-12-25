import type { CookieOptions, Response } from "express";
import jwt from "jsonwebtoken";

export const COOKIE_NAME = "session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

const isProduction = process.env.NODE_ENV === "production";
const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

const options: CookieOptions = {
  httpOnly: true,
  secure: isProduction,
  sameSite: "lax",
  path: "/",
};

export function setSessionCookie(
  res: Response,
  user: { id: number; role: string },
) {
  const token = jwt.sign({ role: user.role }, String(JWT_SECRET), {
    subject: String(user.id),
    expiresIn: MAX_AGE_SECONDS,
  });
  res.cookie(COOKIE_NAME, token, {
    ...options,
    maxAge: MAX_AGE_SECONDS * 1000,
  });
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(COOKIE_NAME, options);
}
