import type { Request, Response } from "express";
import * as authService from "../services/auth.service";
import { loginSchema, registerSchema } from "../validators/auth";
import { clearSessionCookie, setSessionCookie } from "../utils/authCookie";

export async function register(req: Request, res: Response) {
  const session = await authService.register(registerSchema.parse(req.body));
  setSessionCookie(res, session.user);
  res.status(201).json(session);
}

export async function login(req: Request, res: Response) {
  const session = await authService.login(loginSchema.parse(req.body));
  setSessionCookie(res, session.user);
  res.json(session);
}

export async function me(_req: Request, res: Response) {
  res.json(await authService.getSession(res.locals.userId));
}

export function logout(_req: Request, res: Response) {
  clearSessionCookie(res);
  res.status(204).end();
}
