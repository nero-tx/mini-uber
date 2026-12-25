import type { IncomingMessage, Server } from "node:http";
import jwt from "jsonwebtoken";
import { WebSocketServer, type WebSocket } from "ws";
import { z } from "zod";
import {
  addCaptain,
  flushLocations,
  getAvailableCaptains,
  loadCaptain,
  removeCaptain,
  setLocation,
  type LiveCaptain,
} from "./location.store";
import { env } from "@/src/utils/config";
import {
  clients,
  isConnected,
  send,
  sendToRole,
  type Role,
} from "./socket.clients";
import { COOKIE_NAME } from "./authCookie";

const messageSchema = z.object({
  type: z.literal("captain:location"),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

function authenticate(req: IncomingMessage) {
  const token = req.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`))
    ?.slice(COOKIE_NAME.length + 1);
  if (!token) return null;
  try {
    const payload = jwt.verify(token, env.jwtSecret, { algorithms: ["HS256"] });
    if (typeof payload === "string") return null;
    return { userId: Number(payload.sub), role: payload.role as Role };
  } catch {
    return null;
  }
}

export function initSocket(server: Server) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 1024 });
  const alive = new WeakSet<WebSocket>();

  server.on("upgrade", async (req, socket, head) => {
    socket.on("error", () => socket.destroy());
    const reject = (status: string) =>
      socket.end(`HTTP/1.1 ${status}\r\nConnection: close\r\n\r\n`);

    if (req.url !== "/ws") return reject("404 Not Found");
    // Stops other websites from opening a socket with the visitor's cookie
    if (req.headers.origin !== env.clientUrl) return reject("403 Forbidden");
    const user = authenticate(req);
    if (!user) return reject("401 Unauthorized");

    let captain: LiveCaptain | null = null;
    try {
      if (user.role === "captain") captain = await loadCaptain(user.userId);
    } catch (error) {
      console.error(error);
      return reject("500 Internal Server Error");
    }

    wss.handleUpgrade(req, socket, head, (ws) => {
      clients.set(ws, user);
      alive.add(ws);
      if (captain) addCaptain(captain);
      if (user.role === "user")
        send(ws, "captains:available", getAvailableCaptains());

      ws.on("pong", () => alive.add(ws));
      ws.on("error", (error) => console.error("Socket error:", error.message));

      ws.on("message", (raw) => {
        if (user.role !== "captain") return;
        try {
          const message = messageSchema.parse(JSON.parse(raw.toString()));
          setLocation(user.userId, message.latitude, message.longitude);
        } catch {
          send(ws, "error", { message: "Invalid message" });
        }
      });

      ws.on("close", () => {
        clients.delete(ws);
        if (user.role === "captain" && !isConnected(user.userId))
          void removeCaptain(user.userId);
      });
    });
  });

  // Every 5 seconds: save locations and update passengers
  const sync = setInterval(() => {
    void flushLocations();
    sendToRole("user", "captains:available", getAvailableCaptains());
  }, 5000);

  // Drop connections that died without closing
  const heartbeat = setInterval(() => {
    for (const ws of wss.clients) {
      if (!alive.has(ws)) ws.terminate();
      else {
        alive.delete(ws);
        ws.ping();
      }
    }
  }, 30_000);

  server.on("close", () => {
    clearInterval(sync);
    clearInterval(heartbeat);
    wss.close();
  });
}
