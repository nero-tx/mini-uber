import { useCallback, useEffect, useRef, useState } from "react";
import type { SocketEvent } from "../types/trip";

export function useSocket(
  enabled: boolean,
  onEvent: (event: SocketEvent) => void,
  onOpen?: () => void,
) {
  const socket = useRef<WebSocket | null>(null);
  const handlers = useRef({ onEvent, onOpen });
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    handlers.current = { onEvent, onOpen };
  });

  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    let retry: number | undefined;

    function connect() {
      const protocol = location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(`${protocol}://${location.host}/ws`);
      socket.current = ws;
      ws.onopen = () => {
        setConnected(true);
        handlers.current.onOpen?.(); // refetch anything missed while offline
      };
      ws.onmessage = (e) => handlers.current.onEvent(JSON.parse(e.data));
      ws.onclose = () => {
        setConnected(false);
        if (!stopped) retry = window.setTimeout(connect, 3000);
      };
    }

    connect();
    return () => {
      stopped = true;
      clearTimeout(retry);
      socket.current?.close();
    };
  }, [enabled]);

  const send = useCallback((message: object) => {
    if (socket.current?.readyState === WebSocket.OPEN)
      socket.current.send(JSON.stringify(message));
  }, []);

  return { connected, send };
}
