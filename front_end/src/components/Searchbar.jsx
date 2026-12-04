import { useEffect, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { socialApi } from "../api/socialApi.js";
import { useT } from "../i18n.jsx";

export default function Searchbar() {
  const t = useT();
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [requested, setRequested] = useState(new Set());

  useEffect(() => {
    const search = query.trim();
    if (!search) {
      setUsers([]);
      setLoading(false);
      setError("");
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError("");
    const timer = window.setTimeout(async () => {
      try {
        const response = await socialApi.getUsers(search);
        const results = Array.isArray(response)
          ? response
          : response?.users ?? response?.items;
        if (!Array.isArray(results)) {
          throw new Error("The user search response was not a list.");
        }
        if (!cancelled) setUsers(results);
      } catch (requestError) {
        if (!cancelled) {
          setUsers([]);
          setError(requestError.message || t("couldNotSearchUsers"));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, t]);

  const sendFriendRequest = async (userId) => {
    setError("");
    try {
      await socialApi.sendFriendRequest(userId);
      setRequested((current) => new Set(current).add(userId));
    } catch (error) {
      setError(error.message || t("couldNotSendFriendRequest"));
    }
  };

  return (

    <div className="relative w-[220px] max-w-[42vw] shrink-0">
      <Search size={14} className=" ml-4 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={t("searchUsers")}
        aria-label={t("searchUsers")}
        className="ml-4 w-[600px] rounded-md border border-line bg-card py-1.5 ps-8 pe-2 text-[11px] text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15"
      />
      {query.trim() && (
        <ul
          aria-busy={loading}
          className="absolute start-0 top-full z-30 mt-2 w-full overflow-hidden rounded-lg border border-line bg-card p-1.5 shadow-lg shadow-ink/10"
        >
          {loading && (
            <li className="px-2.5 py-2 text-[10px] text-muted">{t("searchingUsers")}</li>
          )}
          {error && (
            <li role="alert" className="px-2.5 py-2 text-[10px] text-rose-400">
              {error}
            </li>
          )}
          {!loading && !error && users.length === 0 && (
            <li className="px-2.5 py-2 text-[10px] text-muted">{t("noUsersFound")}</li>
          )}
          {!loading && !error && users.map((user) => {
            const name = user.name ?? user.username ??
              `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
            const sent = requested.has(user.id);
            return (
              <li key={user.id} className="flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-[11px] hover:bg-tint">
                <span className="min-w-0 truncate">{name}</span>
                <button
                  type="button"
                  disabled={sent}
                  onClick={() => sendFriendRequest(user.id)}
                  title={t("sendFriendRequest")}
                  className="grid h-6 w-6 shrink-0 cursor-pointer place-items-center rounded-md text-accent hover:bg-tint2 disabled:cursor-default disabled:text-muted"
                >
                  {sent ? "✓" : <UserPlus size={13} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
