import { useState } from "react";
import { MessageCircle, Send, ChevronLeft, Swords } from "lucide-react";
import Pop from "./Pop.jsx";
import { useT } from "../i18n.jsx";

// Local friend data for the frontend-only experience.
const FRIENDS = [
  { id: 2, name: "jilali", on: true },
  { id: 3, name: "jilali", on: false },
];

export default function Messages({ onInvite, user, onNeedAuth }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(null);
  const [text, setText] = useState("");
  const [threads, setThreads] = useState({ 2: [{ me: false, text: "Ready for a match?" }] });
  const [unread, setUnread] = useState({ 2: 1 });

  const openChat = (id) => {
    setActive(id);
    setUnread((current) => ({ ...current, [id]: 0 }));
  };

  const send = (friend) => {
    if (!text.trim()) return;

    setThreads((current) => ({
      ...current,
      [friend.id]: [...(current[friend.id] ?? []), { me: true, text: text.trim() }],
    }));
    setText("");
  };

  const total = Object.values(unread).reduce((a, b) => a + b, 0);
  const friend = FRIENDS.find((item) => item.id === active);

  return (
    <Pop
      open={open}
      setOpen={(value) => (value && !user ? onNeedAuth() : setOpen(value))}
      label={t("messages")}
      badge={total}
      icon={<MessageCircle size={16} strokeWidth={1.5} />}
    >
      {!friend ? (
        <>
          <p className="mb-2 font-medium">{t("friends")}</p>
          {FRIENDS.map((item) => (
            <button
              key={item.id}
              onClick={() => openChat(item.id)}
              className="flex w-full cursor-pointer items-center gap-2 rounded px-1 py-1.5 text-start hover:bg-tint"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-tint2 text-[8px] font-medium text-accent">
                {item.name.slice(0, 2).toUpperCase()}
              </span>
              <span className="flex-1">
                {item.name}
                <span className="block text-[9px] text-muted">{item.on ? t("online") : t("offline")}</span>
              </span>
              {unread[item.id] > 0 && (
                <span className="rounded-full bg-accent px-1.5 text-[8px] text-white">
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
            <span className="flex-1 font-medium"> {friend.name} </span>
            <button
              disabled={!friend.on}
              onClick={() => {
                onInvite(friend);
                setThreads((current) => ({
                  ...current,
                  [friend.id]: [
                    ...(current[friend.id] ?? []),
                    { sys: true, text: t("invited").replace("{n}", friend.name) },
                  ],
                }));
              }}
              className="flex cursor-pointer items-center gap-1 rounded border border-line px-2 py-1 text-[9px] text-accent disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Swords size={10} />
              {t("invite")}
            </button>
          </div>
          <div className="flex h-44 flex-col gap-1.5 overflow-y-auto">
            {(threads[friend.id] ?? []).map((message, index) =>
              message.sys ? (
                <p key={index} className="py-1 text-center text-[9px] text-muted">
                  {message.text}
                </p>
              ) : (
                <p
                  key={index}
                  className={`max-w-[80%] rounded-lg px-2.5 py-1.5 ${
                    message.me ? "ms-auto bg-accent text-white" : "bg-tint"
                  }`}
                >
                  {message.text}
                </p>
              )
            )}
          </div>
          <div className="mt-2 flex gap-1.5">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(friend)}
              placeholder={t("type")}
              className="min-w-0 flex-1 rounded border border-line bg-paper px-2 py-1.5 outline-none focus:border-accent"
            />
            <button
              aria-label={t("send")}
              onClick={() => send(friend)}
              className="grid w-8 cursor-pointer place-items-center rounded bg-accent text-white"
            >
              <Send size={12} />
            </button>
          </div>
        </>
      )}
    </Pop>
  );
}
