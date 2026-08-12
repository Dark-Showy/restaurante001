import { useEffect, useRef } from "react";
import { io } from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

let sharedSocket = null;

function getSocket() {
  if (!sharedSocket) {
    sharedSocket = io(SOCKET_URL, {
      autoConnect: true,
      transports: ["websocket", "polling"],
    });
  }
  return sharedSocket;
}

/**
 * Reusable Socket.IO hook.
 *
 * @param {Object} options
 * @param {Function} [options.onConnect] - called (with the socket) once connected, useful to emit join events.
 * @param {Object} [options.listeners] - map of eventName -> handler, attached/detached automatically.
 */
export function useSocket({ onConnect, listeners } = {}) {
  const socketRef = useRef(null);
  const onConnectRef = useRef(onConnect);
  const listenersRef = useRef(listeners);

  onConnectRef.current = onConnect;
  listenersRef.current = listeners;

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;

    function handleConnect() {
      onConnectRef.current?.(socket);
    }

    if (socket.connected) {
      handleConnect();
    }
    socket.on("connect", handleConnect);

    const attachedListeners = listenersRef.current || {};
    const entries = Object.entries(attachedListeners);
    entries.forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    return () => {
      socket.off("connect", handleConnect);
      entries.forEach(([event, handler]) => {
        socket.off(event, handler);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return socketRef;
}

export default useSocket;
