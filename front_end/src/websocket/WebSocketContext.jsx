import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { authApi } from "../api/authApi.js";
import OtherWindow from "../components/OtherWindow.jsx";

const WebSocketContext = createContext(null);
let nextRequestId = 0;

export function WebSocketProvider({ children }) {
  const socketRef = useRef(null);
  const subscribersRef = useRef(new Map());
  const requestsRef = useRef(new Map());
  const authenticatedRef = useRef(false);
  const authAttemptRef = useRef(0);
  const reconnectTimerRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [ready, setReady] = useState(false);
  const [replaced, setReplaced] = useState(false);

  const send = useCallback((type, data = {}) => {
    const socket = socketRef.current;
    if (socket?.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify({ type, ...data }));
    return true;
  }, []);

  const subscribe = useCallback((type, callback) => {
    const callbacks = subscribersRef.current.get(type) ?? new Set();
    callbacks.add(callback);
    subscribersRef.current.set(type, callbacks);

    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) subscribersRef.current.delete(type);
    };
  }, []);

  const rejectPendingRequests = useCallback(() => {
    requestsRef.current.forEach((rejectRequest) => rejectRequest());
  }, []);

  const connect = useCallback(() => {
    if (!authenticatedRef.current) return;
    const currentSocket = socketRef.current;
    if (
      currentSocket &&
      [WebSocket.CONNECTING, WebSocket.OPEN].includes(currentSocket.readyState)
    ) return;

    const protocol = location.protocol === "https:" ? "wss:" : "ws:";
    const socket = new WebSocket(`${protocol}//${location.host}/ws`);
    socketRef.current = socket;

    socket.onopen = () => {
      if (socketRef.current !== socket || !authenticatedRef.current) return;
      setConnected(true);
      setReady(true);
    };

    socket.onmessage = (event) => {
      if (socketRef.current !== socket) return;
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (!message || typeof message !== "object" || typeof message.type !== "string") {
        return;
      }
      subscribersRef.current.get(message.type)?.forEach((callback) => callback(message));
    };

    socket.onclose = (event) => {
      if (socketRef.current !== socket) return;
      socketRef.current = null;
      setConnected(false);
      setReady(false);
      rejectPendingRequests();
      if (event.code === 4001) {
        authenticatedRef.current = false;
        setReplaced(true);
        return;
      }
      if (authenticatedRef.current) {
        reconnectTimerRef.current = window.setTimeout(connect, 2000);
      }
    };
  }, [rejectPendingRequests]);

  const disconnect = useCallback(() => {
    authAttemptRef.current += 1;
    authenticatedRef.current = false;
    window.clearTimeout(reconnectTimerRef.current);
    reconnectTimerRef.current = null;
    const socket = socketRef.current;
    socketRef.current = null;
    setConnected(false);
    setReady(false);
    rejectPendingRequests();
    if (socket) {
      socket.onclose = null;
      socket.close();
    }
  }, [rejectPendingRequests]);

  const authenticate = useCallback(async () => {
    const attempt = ++authAttemptRef.current;
    try {
      const session = await authApi.getSession();
      if (authAttemptRef.current !== attempt) return false;
      if (!session) {
        disconnect();
        return false;
      }
      authenticatedRef.current = true;
      connect();
      return true;
    } catch (error) {
      if (authAttemptRef.current !== attempt) return false;
      if (error.status !== 401 && error.status !== 403) {
        console.error("Could not load the WebSocket session", error);
      }
      disconnect();
      return false;
    }
  }, [connect, disconnect]);

  const request = useCallback((type, data, {
    responseType,
    errorType = "ERROR",
    timeout = 15000,
  }) => new Promise((resolve, reject) => {
    const requestId = data?.requestId ?? `ws-request-${Date.now()}-${++nextRequestId}`;
    let responseUnsubscribe;
    let errorUnsubscribe;
    const cleanup = () => {
      window.clearTimeout(timer);
      responseUnsubscribe?.();
      errorUnsubscribe?.();
      requestsRef.current.delete(requestId);
    };

    const finish = (callback, value) => {
      cleanup();
      callback(value);
    };

    const onResponse = (message) => {
      if (message.requestId === requestId) finish(resolve, message);
    };

    const onError = (message) => {
      if (message.requestId !== requestId) return;
      const error = new Error(message.message || "The WebSocket request failed.");
      error.code = message.code;
      error.type = message.type;
      error.payload = message;
      finish(reject, error);
    };
    
    const timer = window.setTimeout(() => {
      finish(reject, new Error(`Timed out waiting for ${responseType}.`));
    }, timeout);

    responseUnsubscribe = subscribe(responseType, onResponse);
    errorUnsubscribe = subscribe(errorType, onError);
    requestsRef.current.set(requestId, () =>
      finish(reject, new Error("The WebSocket connection closed before the request completed.")),
    );

    if (!send(type, { ...data, requestId })) {
      finish(reject, new Error("The WebSocket is not connected."));
    }
  }), [send, subscribe]);

  useEffect(() => {
    let active = true;
    const attempt = authAttemptRef.current;
    authApi.getSession()
      .then((session) => {
        if (!active || authAttemptRef.current !== attempt) return;
        if (!session) {
          disconnect();
          return;
        }
        authenticatedRef.current = true;
        connect();
      })
      .catch((error) => {
        if (!active || authAttemptRef.current !== attempt) return;
        if (error.status !== 401 && error.status !== 403) {
          console.error("Could not restore the WebSocket session", error);
        }
      });

    return () => {
      active = false;
      authAttemptRef.current += 1;
      authenticatedRef.current = false;
      window.clearTimeout(reconnectTimerRef.current);
      const socket = socketRef.current;
      socketRef.current = null;
      rejectPendingRequests();
      if (socket) {
        socket.onclose = null;
        socket.close();
      }
    };
  }, [connect, disconnect, rejectPendingRequests]);

  const value = useMemo(
    () => ({ send, request, subscribe, authenticate, disconnect, connected, ready }),
    [send, request, subscribe, authenticate, disconnect, connected, ready],
  );

  return (
    <WebSocketContext.Provider value={value}>
      {replaced ? <OtherWindow /> : children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error("useWebSocket must be used inside a WebSocketProvider");
  }
  return context;
}
