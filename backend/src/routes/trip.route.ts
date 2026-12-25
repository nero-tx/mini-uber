import { Router, type RequestHandler } from "express";
import * as tripController from "../controllers/trip.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { HttpError } from "../utils/httpError";

const requireRole =
  (role: "user" | "captain"): RequestHandler =>
  (_req, res, next) =>
    next(
      res.locals.role === role ? undefined : new HttpError(403, "Not allowed"),
    );

export const tripRouter = Router();
tripRouter.use(requireAuth);

tripRouter.post("/", requireRole("user"), tripController.create);
tripRouter.get("/current", tripController.current);
tripRouter.get("/available", requireRole("captain"), tripController.available);
tripRouter.post("/:id/accept", requireRole("captain"), tripController.accept);
tripRouter.post("/:id/cancel", requireRole("user"), tripController.cancel);
tripRouter.post(
  "/:id/complete",
  requireRole("captain"),
  tripController.complete,
);
