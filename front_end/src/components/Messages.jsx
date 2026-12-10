import { useContext, useEffect, useState } from "react";
import { MessageCircle, Send, ChevronLeft } from "lucide-react";
import Pop from "./Pop.jsx";
import { I18n, tr, useT } from "../i18n.jsx";
import { socialApi } from "../api/socialApi.js";
import useChatSocket from "../hooks/useChatSocket.js";
import useFriendPresence from "../hooks/useFriendPresence.js";

export default function Messages({ user }) {
  const t = useT();
  const { lang } = useContext(I18n);
  const {
    messages,
    unread,
    totalUnread,
    connected,
    sendMessage,
    markRead,
  } = useChatSocket();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [friends, setFriends] = useState([]);
  const [friendsLoading, setFriendsLoading] = useState(false);
  const [friendsLoaded, setFriendsLoaded] = useState(false);
  const [friendsError, setFriendsError] = useState("");
  const [text, setText] = useState("");
  const [sendError, setSendError] = useState("");

  // Wait until the friends list is in state before asking for presence,
  // otherwise the snapshot reply updates an empty list and is lost.
  useFriendPresence(setFriends, undefined, friendsLoaded);

  useEffect(() => {
    if (!open) {
      setFriendsLoaded(false);
      return;
    }

    let cancelled = false;
    setActive(null);
    setFriendsLoading(true);
    setFriendsLoaded(false);
    setFriendsError("");

    socialApi.getFriends()
      .then((response) => {
        const items = Array.isArray(response) ? response : response?.friends;
        if (!Array.isArray(items)) {
          throw new Error(tr(lang, "unexpectedFriendsResponse"));
        }
        if (!cancelled) {
          setFriends(items.map((item) => ({
            ...item,
            id: String(item.id),
            name: item.name ?? item.username ??
              (`${item.firstName ?? ""} ${item.lastName ?? ""}`.trim() || t("player")),
            on: Boolean(item.online ?? item.on),
          })));
          setFriendsLoaded(true);
        }
      })
      .catch((error) => {
        if (!cancelled) setFriendsError(error.message || t("friendsLoadFailed"));
      })
      .finally(() => {
        if (!cancelled) setFriendsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, user, lang, t]);

  const openChat = (id) => {
    setActive(id);
    markRead(id);
  };

  useEffect(() => {
    if (active) markRead(active);
  }, [active, messages, markRead]);

  const send = (friend) => {
    if (!text.trim()) return;
    setSendError("");
    if (!sendMessage(friend.id, text)) {
      setSendError(
        connected ? t("couldNotSendMessage") : t("chatNotConnected"),
      );
      return;
    }
    setText("");
  };

  const friend = friends.find((item) => item.id === active);

  const StatusDot = ({ on }) => (
    <span
      role="img"
      aria-label={on ? t("online") : t("offline")}
      title={on ? t("online") : t("offline")}
      className={`absolute -bottom-0.5 -end-0.5 h-2 w-2 rounded-full border border-paper ${
        on ? "bg-emerald-500" : "bg-gray-400"
      }`}
    />
  );

  return (
    <Pop
      open={open}
      setOpen={setOpen}
      label={t("messages")}
      badge={totalUnread}
      icon={<MessageCircle size={18} strokeWidth={2} />}
    >
      {!friend ? (
        <>
          <p className="mb-2 font-medium"> {t("friends")} </p>
          {friendsError ? (
            <p role="alert" className="py-2 text-rose-400"> {friendsError} </p>
          ) : friendsLoading ? (
            <p className="py-2 text-muted">{t("loadingFriends")}</p>
          ) : friends.length === 0 ? (
            <p className="py-2 text-muted">{t("noFriends")}</p>
          ) : friends.map((item) => (
            <button
              key={item.id}
              onClick={() => openChat(item.id)}
              className="flex w-full cursor-pointer items-center gap-2 rounded px-1 py-1.5 text-start hover:bg-tint"
            >
              <span className="relative shrink-0">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-tint2 text-[8px] font-medium text-accent">
                  {item.name.slice(0, 2).toUpperCase()}
                </span>
                <StatusDot on={item.on} />
              </span>
              <span className="flex-1 truncate">{item.name}</span>
              {unread[item.id] > 0 && (
                <span className="rounded-full bg-ink px-1.5 text-[8px] text-paper">
                  {unread[item.id]}
                </span>
              )}
            </button>
          ))}
        </>
      ) : (
        <>
          <div className="mb-2 flex items-center gap-2">
            <button
              aria-label={t("back")}
              onClick={() => setActive(null)}
              className="cursor-pointer"
            >
              <ChevronLeft size={14} className="rtl:rotate-180" />
            </button>
            <span className="flex flex-1 items-center gap-1.5 font-medium">
              {friend.name}
              <span
                role="img"
                aria-label={friend.on ? t("online") : t("offline")}
                title={friend.on ? t("online") : t("offline")}
                className={`h-2 w-2 rounded-full ${friend.on ? "bg-emerald-500" : "bg-gray-400"}`}
              />
            </span>
          </div>
          <div className="flex h-44 flex-col gap-1.5 overflow-y-auto">
            {(messages[friend.id] ?? []).map((message, index) => (
              <p
                key={`${message.at ?? index}-${index}`}
                className={`max-w-[80%] rounded-lg px-2.5 py-1.5 ${
                  message.fromId === "me" ? "ms-auto bg-ink text-paper" : "bg-tint"
                }`}
              >
                {message.text}
              </p>
            ))}
          </div>
          {sendError && (
            <p role="alert" className="mt-1 text-[10px] text-rose-400">
              {sendError}
            </p>
          )}
          <div className="mt-2 flex gap-1.5">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(friend)}
              placeholder={t("type")}
              maxLength={100}
              className="min-w-0 flex-1 rounded border border-line bg-paper px-2 py-1.5 outline-none focus:border-accent"
            />
            <button
              aria-label={t("send")}
              onClick={() => send(friend)}
              className="grid w-8 cursor-pointer place-items-center rounded bg-ink text-paper"
            >
              <Send size={12} />
            </button>
          </div>
        </>
      )}
    </Pop>
  );
}
