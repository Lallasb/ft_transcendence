import { useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { socialApi } from "../api/socialApi.js";

export default function Searchbar() {
  const [query, setQuery] = useState("");
  const [requested, setRequested] = useState(new Set());
  const users = query.trim() ? [{ id: 1, name: query.trim() }] : [];
  const sendFriendRequest = async (userId) => {
    try {
      await socialApi.sendFriendRequest(userId);
      setRequested((current) => new Set(current).add(userId));
    } catch (error) {
      window.alert(error.message);
    }
  };

  return (
    <div className="relative w-[220px] max-w-[42vw] shrink-0">
      <Search size={14} className=" ml-4 pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted" />
      <input
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search users"
        className="ml-4 w-[600px] rounded-md border border-line bg-card py-1.5 ps-8 pe-2 text-[11px] text-ink outline-none transition-colors placeholder:text-muted focus:border-accent focus:ring-2 focus:ring-accent/15"
      />
      {users.length > 0 && (
        <ul className="absolute start-0 top-full z-30 mt-2 w-full overflow-hidden rounded-lg border border-line bg-card p-1.5 shadow-lg shadow-ink/10">
          {users.map((user) => {
            const name = user.name ?? `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim();
            const sent = requested.has(user.id);
            return (
              <li key={user.id} className="flex items-center justify-between gap-2 rounded-md px-2.5 py-2 text-[11px] hover:bg-tint">
                <span className="min-w-0 truncate">{name}</span>
                <button
                  type="button"
                  disabled={sent}
                  onClick={() => sendFriendRequest(user.id)}
                  title="Send friend request"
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
