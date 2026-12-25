import { WebSocket } from "ws";

export type Role = "user" | "captain";
interface Client {
  userId: number;
  role: Role;
}

// One person can have several tabs open
export const clients = new Map<WebSocket, Client>();

export function send(ws: WebSocket, type: string, data: unknown) {
  if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify({ type, data }));
}

export function sendToUser(userId: number, type: string, data: unknown) {
  for (const [ws, client] of clients)
    if (client.userId === userId) send(ws, type, data);
}

export function sendToRole(role: Role, type: string, data: unknown) {
  for (const [ws, client] of clients)
    if (client.role === role) send(ws, type, data);
}

export const isConnected = (userId: number) =>
  [...clients.values()].some((client) => client.userId === userId);
