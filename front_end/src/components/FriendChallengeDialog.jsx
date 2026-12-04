import { Loader2, Swords } from "lucide-react";
import { useT } from "../i18n.jsx";

const LEVELS = [["Easy", "easy"], ["Medium", "medium"], ["Hard", "hard"]];

export default function FriendChallengeDialog({ challenge, onChooseLevel, onClose }) {
  const t = useT();
  if (!challenge) return null;

  const friendName = challenge.friend.name;
  const waiting = challenge.phase === "waiting";
  const accepted = challenge.phase === "accepted";
  const starting = challenge.phase === "starting";
  const started = challenge.phase === "started";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="friend-challenge-title"
      className="fixed inset-0 z-[100] grid place-items-center bg-ink/45 p-4 backdrop-blur-sm"
    >
      <section className="w-full max-w-sm rounded-2xl border border-line bg-card p-6 text-center shadow-2xl">
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-tint text-accent">
          {waiting || starting ? (
            <Loader2 size={22} className="animate-spin" aria-hidden="true" />
          ) : (
            <Swords size={22} aria-hidden="true" />
          )}
        </div>

        <h2 id="friend-challenge-title" className="mt-4 font-serif text-xl text-ink">
          {waiting
            ? t("friendInviteWaiting").replace("{n}", friendName)
            : accepted
              ? t("friendInviteAccepted").replace("{n}", friendName)
              : starting
                ? t("friendInviteStarting")
                : t("friendInviteStarted").replace("{n}", friendName)}
        </h2>
        <p className="mt-2 text-sm text-muted">{t("friendInviteDemo")}</p>

        {accepted && (
          <>
            <p className="mt-5 text-sm font-medium text-ink">{t("chooseLevel")}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {LEVELS.map(([level, labelKey]) => (
                <button
                  key={level}
                  type="button"
                  onClick={() => onChooseLevel(level)}
                  className="cursor-pointer rounded-md border border-line px-2 py-2 text-sm text-accent hover:border-accent hover:bg-tint"
                >
                  {t(labelKey)}
                </button>
              ))}
            </div>
          </>
        )}

        {waiting && (
          <button
            type="button"
            onClick={onClose}
            className="mt-5 cursor-pointer rounded-md border border-line px-4 py-2 text-sm text-muted hover:bg-tint"
          >
            {t("cancel")}
          </button>
        )}

        {(starting || started) && (
          <button
            type="button"
            onClick={onClose}
            disabled={starting}
            className="mt-5 cursor-pointer rounded-md bg-accent px-4 py-2 text-sm text-white disabled:cursor-wait disabled:opacity-60"
          >
            {t("close")}
          </button>
        )}
      </section>
    </div>
  );
}
