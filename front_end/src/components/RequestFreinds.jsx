import { useEffect, useState } from "react";
import { Check, UserRoundPlus, X } from "lucide-react";
import { socialApi } from "../api/socialApi.js";
import { useT } from "../i18n.jsx";

export default function FriendRequestIcon({ user }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setRequests([]);
      setError(null);
      return;
    }

    let cancelled = false;
    socialApi.getFriendRequests()
      .then((items) => {
        if (!cancelled) setRequests(items ?? []);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.message || t("friendRequestsLoadFailed"));
      });

    return () => {
      cancelled = true;
    };
  }, [user, t]);

  const updateRequest = async (requestId, action) => {
    try {
      await action(requestId);
      setRequests((current) =>
        current.filter((request) => request.id !== requestId),
      );
    } catch (requestError) {
      setError(requestError.message || t("friendRequestActionFailed"));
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
        className="relative grid h-8 w-8 cursor-pointer place-items-center rounded-md border border-line bg-card text-muted transition-colors hover:border-accent hover:bg-tint hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent/30"
      >
        <UserRoundPlus size={15} strokeWidth={1.7} />
        {visibleRequests.length > 0 && (
          <span className="absolute -right-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[8px] font-medium text-white">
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
                  onClick={() => updateRequest(request.id, socialApi.acceptFriendRequest)}
                  className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-accent hover:bg-tint2"
                >
                  <Check size={13} />
                </button>
                <button
                  type="button"
                  title={t("declineRequest")}
                  onClick={() => updateRequest(request.id, socialApi.declineFriendRequest)}
                  className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-muted hover:bg-tint2 hover:text-ink"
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