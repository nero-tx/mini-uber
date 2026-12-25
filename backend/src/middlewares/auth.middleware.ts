import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { COOKIE_NAME } from "../utils/authCookie";
import { HttpError } from "../utils/httpError";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error("JWT_SECRET is not defined in environment variables");
}

export const requireAuth: RequestHandler = (req, res, next) => {
  try {
    const session = req.cookies?.[COOKIE_NAME];
    const payload = jwt.verify(session, JWT_SECRET, {
      algorithms: ["HS256"],
    });
    if (typeof payload === "string") throw new Error("Invalid token");
    res.locals.userId = Number(payload.sub);
    res.locals.role = payload.role;
    next();
  } catch {
    next(new HttpError(401, "Not authenticated"));
  }
};
