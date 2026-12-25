import { Router } from "express";
import { register, login } from "../controllers/auth.controller";
import { rateLimit } from "express-rate-limit";
import * as authController from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth.middleware";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  message: { message: "Too many attempts. Try again in a few minutes." },
});

export const authRouter = Router();

authRouter.post("/register", limiter, authController.register);
authRouter.post("/login", limiter, authController.login);
authRouter.get("/me", requireAuth, authController.me);
authRouter.post("/logout", authController.logout);

