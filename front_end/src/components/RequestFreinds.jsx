import { useState } from "react";
import { Check, UserRoundPlus, X } from "lucide-react";

export default function FriendRequestIcon({ requests = [], onAccept, onDecline }) {
  
  const [open, setOpen] = useState(false);
  const [dismissed, setDismissed] = useState([]);

 
  const visibleRequests = requests.filter((request) => !dismissed.includes(request.id));

  const dismiss = (id, callback) => {
    setDismissed((current) => [...current, id]);
    callback?.(id);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((current) => !current)}
        title="Friend requests"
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
          {visibleRequests.length === 0 && (
            <li className="px-2.5 py-3 text-center text-muted"> No friend requests </li>
          )}
          {visibleRequests.map((request) => (
            <li key={request.id} className="flex items-center justify-between gap-3 rounded-md px-2.5 py-2 hover:bg-tint">
              <span className="min-w-0 truncate">{request.name ?? `${request.firstName ?? ""} ${request.lastName ?? ""}`.trim()}</span>
              <span className="flex shrink-0 gap-1">
                <button
                  type="button"
                  title="Accept request"
                  onClick={() => dismiss(request.id, onAccept)}
                  className="grid h-6 w-6 cursor-pointer place-items-center rounded-md text-accent hover:bg-tint2"
                >
                  <Check size={13} />
                </button>
                <button
                  type="button"
                  title="Decline request"
                  onClick={() => dismiss(request.id, onDecline)}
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