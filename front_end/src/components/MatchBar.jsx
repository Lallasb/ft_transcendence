import { useT } from "../i18n.jsx";
import { UserRound, Users, UsersRound } from "lucide-react";

export default function MatchBar({
  m,
  onPick,
}) {
  const t = useT();

  if (m.phase === "choosing") {
    return (
      <section className="mb-3 rounded-md border border-line bg-card p-3">
        <p className="text-[11px] font-medium">
          {t("choosePlayers")}
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {[
            ["solo", "soloMode", UserRound],
            ["duo", "duoMode", Users],
            ["trio", "trioMode", UsersRound],
          ].map(([mode, labelKey, Icon]) => (
            <button
              key={mode}
              onClick={() => onPick(mode)}
              aria-label={t(labelKey)}
              title={t(labelKey)}
              className="grid min-h-14 cursor-pointer place-items-center rounded-md border border-line p-2.5 text-accent hover:border-accent hover:bg-tint"
            >
              <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (m.phase === "error") {
    return (
      <section role="alert" className="mb-3 rounded-md border border-rose-400/40 bg-card p-3 text-[11px] text-rose-500">
        {m.error}
      </section>
    );
  }

  if (m.phase === "live") {
    const players = m.players ?? [];

    return (
      <section className="mb-3 rounded-md border border-line bg-card p-3">
        <p className="mb-2 text-[11px] font-medium">
          {players.length ? "Players" : "Waiting for player progress…"}
        </p>
        <ul className="space-y-2.5">
          {players.map((player) => {
            const progress = Math.max(0, Math.min(81, player.progress ?? 0));
            const remaining = 81 - progress;

            return (
              <li key={player.id}>
                <div className="mb-1 flex items-center justify-between gap-3 text-[10px]">
                  <span className="truncate font-medium">{player.name}</span>
                  <span className="shrink-0 text-muted">{progress} / 81</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${player.name} puzzle cells remaining`}
                  aria-valuemin={0}
                  aria-valuemax={81}
                  aria-valuenow={remaining}
                  className="h-1.5 overflow-hidden rounded-full bg-tint2"
                >
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-300"
                    style={{ width: `${(remaining / 81) * 100}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    );
  }

  return null;
}
