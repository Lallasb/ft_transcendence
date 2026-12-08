import { useCallback, useEffect, useMemo, useState } from "react";
import { useWebSocket } from "../websocket/WebSocketContext.jsx";

const MAX_CHAT_LENGTH = 100;

export default function useChatSocket() {
  const { send, subscribe, connected } = useWebSocket();
  const [messages, setMessages] = useState({});
  const [unread, setUnread] = useState({});

  useEffect(() => {
    const unsubscribe = subscribe("chat.message", (message) => {
      setMessages((current) => ({
        ...current,
        [message.fromId]: [
          ...(current[message.fromId] ?? []),
          { fromId: message.fromId, text: message.text, at: message.at },
        ],
      }));
      setUnread((current) => ({
        ...current,
        [message.fromId]: (current[message.fromId] ?? 0) + 1,
      }));
    });

    return unsubscribe;
  }, [subscribe]);

  const sendMessage = useCallback(
    (toId, text) => {
      const clean = text.trim().slice(0, MAX_CHAT_LENGTH);
      if (!clean) return false;

      const sent = send("chat.message", { toId, text: clean });
      if (sent) {
        setMessages((current) => ({
          ...current,
          [toId]: [
            ...(current[toId] ?? []),
            { fromId: "me", text: clean, at: Date.now() },
          ],
        }));
      }
      return sent;
    },
    [send],
  );

  const markRead = useCallback((userId) => {
    setUnread((current) => ({ ...current, [userId]: 0 }));
  }, []);

  const totalUnread = Object.values(unread).reduce(
    (total, count) => total + count,
    0,
  );

  const value = useMemo(
    () => ({
      messages,
      unread,
      totalUnread,
      connected,
      send,
      subscribe,
      sendMessage,
      markRead,
    }),
    [
      messages,
      unread,
      totalUnread,
      connected,
      send,
      subscribe,
      sendMessage,
      markRead,
    ],
  );

  return value;
}
