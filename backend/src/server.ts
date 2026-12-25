import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { authRouter } from "./routes/auth.route";
import { errorHandler } from "./utils/errorHandler";
import { logger } from "./middlewares/logger.middleware";
import { initSocket } from "./utils/socket.server";
import { tripRouter } from "./routes/trip.route";

const PORT = Number(process.env.PORT ?? 3000);
const clientUrl = process.env.CLIENT_URL ?? "http://localhost:5173";
export const app = express();

app.use(logger);
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRouter);
app.use("/api/trips", tripRouter);
app.use(errorHandler);

const server = app.listen(PORT, () =>
  console.log(`API running on http://localhost:${PORT}`),
);

initSocket(server);
