import { randomUUID } from "node:crypto";
import { createWriteStream, mkdirSync } from "node:fs";
import type { RequestHandler } from "express";

mkdirSync("logs", { recursive: true });
const file = createWriteStream("logs/access.log", { flags: "a" });
file.on("error", (error) =>
  console.error("Logger can't write to file:", error.message),
);

// In memory only: resets when the server restarts.
const stats = {
  since: new Date().toISOString(),
  total: 0,
  errors: 0,
  totalMs: 0,
  routes: {} as Record<string, number>,
};

export function getStats() {
  const { totalMs, ...rest } = stats;
  return {
    ...rest,
    averageMs: stats.total ? Number((totalMs / stats.total).toFixed(1)) : 0,
  };
}

const color = (status: number) =>
  status >= 500 ? 31 : status >= 400 ? 33 : status >= 300 ? 36 : 32;

export const logger: RequestHandler = (req, res, next) => {
  const start = process.hrtime.bigint();
  const id = randomUUID();
  const path = req.originalUrl.split("?")[0]; // query strings can hold private data
  res.setHeader("X-Request-Id", id);

  // "close" also fires when the client disconnects early.
  res.once("close", () => {
    const ms = Number(process.hrtime.bigint() - start) / 1e6;
    const status = res.statusCode;
    const aborted = !res.writableFinished;

    // Use the route pattern so /users/1 and /users/2 count together.
    const route = req.route
      ? `${req.method} ${req.baseUrl}${req.route.path}`
      : "unmatched";
    stats.total++;
    stats.totalMs += ms;
    if (status >= 500) stats.errors++;
    stats.routes[route] = (stats.routes[route] ?? 0) + 1;

    const entry = {
      time: new Date().toISOString(),
      id,
      method: req.method,
      path,
      status,
      ms: Number(ms.toFixed(1)),
      bytes: Number(res.getHeader("content-length") ?? 0),
      ip: req.ip,
      userId: res.locals.userId ?? null,
      userAgent: req.get("user-agent") ?? null,
      aborted,
    };

    console.log(
      `\x1b[${color(status)}m${status}\x1b[0m ${req.method} ${path} ${entry.ms}ms` +
        (entry.userId ? ` user=${entry.userId}` : "") +
        (aborted ? " (aborted)" : ""),
    );
    file.write(JSON.stringify(entry) + "\n");
  });

  next();
};
