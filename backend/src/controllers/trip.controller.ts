import type { Request, Response } from "express";
import { z } from "zod";
import * as tripService from "../services/trip.service";

const lat = z.number().min(-90).max(90);
const lon = z.number().min(-180).max(180);
const createSchema = z.object({
  pickupLat: lat,
  pickupLon: lon,
  destinationLat: lat,
  destinationLon: lon,
});
const idSchema = z.coerce.number().int().positive();

export async function create(req: Request, res: Response) {
  const trip = await tripService.createTrip(
    res.locals.userId,
    createSchema.parse(req.body),
  );
  res.status(201).json(trip);
}

export async function available(_req: Request, res: Response) {
  res.json(await tripService.listPendingTrips());
}

export async function accept(req: Request, res: Response) {
  res.json(
    await tripService.acceptTrip(
      res.locals.userId,
      idSchema.parse(req.params.id),
    ),
  );
}

export async function cancel(req: Request, res: Response) {
  res.json(
    await tripService.cancelTrip(
      res.locals.userId,
      idSchema.parse(req.params.id),
    ),
  );
}

export async function complete(req: Request, res: Response) {
  res.json(
    await tripService.completeTrip(
      res.locals.userId,
      idSchema.parse(req.params.id),
    ),
  );
}

export async function current(_req: Request, res: Response) {
  res.json(
    await tripService.getCurrentTrip(res.locals.userId, res.locals.role),
  );
}