import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { HttpError } from "./httpError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  if (error instanceof ZodError) {
    res
      .status(400)
      .json({ message: error.issues[0]?.message ?? "Invalid input" });
    return;
  }
  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }
  res.status(500).json({ message: "Something went wrong on the server" });
};
