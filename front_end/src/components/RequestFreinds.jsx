import { useEffect, useState } from "react";
import { Check, UserRoundPlus, X } from "lucide-react";
import { socialApi } from "../api/socialApi.js";
import { useT, useTError } from "../i18n.jsx";
import { useWebSocket } from "../websocket/WebSocketContext.jsx";

const mergeRequest = (requests, incoming) => {
  const id = incoming?.id ?? incoming?.requestId;
  if (id == null) return requests;
  const withoutDuplicate = requests.filter(
    (request) => String(request.id) !== String(id),
  );
  return [{ ...incoming, id }, ...withoutDuplicate];
};

export default function FriendRequestIcon({ user }) {
  const t = useT();
  const tError = useTError();
  const { request, subscribe, ready } = useWebSocket();
  const [open, setOpen] = useState(false);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);
  const [pendingIds, setPendingIds] = useState(new Set());

  useEffect(() => {
    if (!user) {
      setRequests([]);
      setError(null);
      return;
    }

    let cancelled = false;
    setRequests([]);
    setError(null);
    socialApi.getFriendRequests()
      .then((items) => {
        if (!Array.isArray(items)) {
          throw new Error(t("friendRequestsLoadFailed"));
        }
        if (!cancelled) {
          setRequests((current) => items.reduce(mergeRequest, current));
        }
      })
      .catch((requestError) => {
        if (!cancelled) setError(tError(requestError.message, "friendRequestsLoadFailed"));;
      });

    return () => {
      cancelled = true;
    };
  }, [user, t]);

  useEffect(() => subscribe("friend.request.received", (message) => {
    const request = message.request;
    if (!request || (request.id == null && request.requestId == null)) {
      console.error("Received an invalid friend request notification", message);
      setError(t("friendRequestsLoadFailed"));
      return;
    }
    setError(null);
    setRequests((current) => mergeRequest(current, request));
  }), [subscribe, t]);

  const updateRequest = async (requestId, action) => {
    const id = String(requestId);
    if (!ready) {
      setError(t("friendRequestActionFailed"));
      return;
    }
    if (pendingIds.has(id)) return;

    setPendingIds((current) => new Set(current).add(id));
    try {
      const response = await request(
        `friend.request.${action}`,
        { friendRequestId: id },
        {
          responseType: "friend.request.action.completed",
          errorType: "friend.request.error",
        },
      );
      if (response.friendRequestId !== id || response.action !== action) {
        throw new Error(t("friendRequestActionFailed"));
      }
      setRequests((current) =>
        current.filter((request) => String(request.id) !== id),
      );
    } catch (requestError) {
      setError(tError(requestError.message, "friendRequestActionFailed"));
    } finally {
      setPendingIds((current) => {
        const next = new Set(current);
        next.delete(id);
        return next;
      });
    }
  };

  const visibleRequests = requests;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        title={t("friendRequests")}
        aria-label={t("friendRequests")}
        aria-expanded={open}
        className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-md text-muted transition-colors hover:bg-tint hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
      >
        <UserRoundPlus size={15} strokeWidth={1.7} />
        {visibleRequests.length > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[8px] font-medium text-paper">
            {visibleRequests.length}
          </span>
        )}
      </button>

      {open && (
        <ul className="absolute end-0 top-full z-20 mt-2 w-64 overflow-hidden rounded-lg border border-line bg-card p-1.5 text-[11px] shadow-lg shadow-ink/10">
          {error && (
            <li className="px-2.5 py-3 text-center text-rose-400">{error}</li>
          )}
          {visibleRequests.length === 0 && (
            <li className="px-2.5 py-3 text-center text-muted">{t("noFriendRequests")}</li>
          )}
          {visibleRequests.map((request) => (
            <li key={request.id} className="flex items-center justify-between gap-3 rounded-md px-2.5 py-2 hover:bg-tint">
              <span className="min-w-0 truncate">{request.name ?? `${request.firstName ?? ""} ${request.lastName ?? ""}`.trim()}</span>
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  title={t("acceptRequest")}
                  disabled={pendingIds.has(String(request.id))}
                  onClick={() => updateRequest(request.id, "accept")}
                  className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-accent hover:bg-tint2 disabled:cursor-wait disabled:opacity-60"
                >
                  <Check size={13} />
                </button>
                <button
                  type="button"
                  title={t("declineRequest")}
                  disabled={pendingIds.has(String(request.id))}
                  onClick={() => updateRequest(request.id, "decline")}
                  className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-muted hover:bg-tint2 hover:text-ink disabled:cursor-wait disabled:opacity-60"
                >
                  <X size={13} />
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}