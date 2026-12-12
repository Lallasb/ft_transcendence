import { useT, useTError } from "../i18n.jsx";
import { UserRound, Users, UsersRound } from "lucide-react";

export default function MatchBar({
  ff,
  m,
  onPick,
}) {
  const t = useT();
  const tError = useTError();

  if (m.phase === "choosing") {
    return (
      <section className="absolute left-1/2 top-10 z-30 w-40 -translate-x-1/2 rounded-md border border-line bg-card p-2 shadow-lg shadow-ink/15">
        <div className="grid grid-cols-3 gap-1.5">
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
              className="grid min-h-10 cursor-pointer place-items-center rounded-md border border-line p-2 text-accent hover:border-accent hover:bg-tint"
            >
              <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (m.phase === "error") {
    return (
      <section role="alert" className="mb-3 rounded-md border border-rose-400/40 bg-card p-3 text-[11px] text-rose-500">
        {tError(m.error, "matchmakingFailed")}
      </section>
    );
  }

  if (m.phase === "live") {
    const players = m.players ?? [];
   

    return (
      <section className="mb-3 rounded-md border border-line bg-card p-3">
        <p className="mb-2 text-[11px] font-medium">
          {players.length ? t("players") : t("waitingProgress")}
        </p>
        <ul className="space-y-2.5">
          {players.map((player) => {
            const totalProgress = m.total ?? 81;
            const progress = Math.max(
              0,
              Math.min(totalProgress, Number(player.progress) || 0),
            );
            return (
              <li key={player.id}>
                <div className="mb-1 flex items-center justify-between gap-3 text-[10px]">
                  <span className="truncate font-medium">{player.name}</span>
                  <span className="shrink-0 text-muted">{progress} / {totalProgress}</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`${player.name} puzzle progress`}
                  aria-valuemin={0}
                  aria-valuemax={totalProgress}
                  aria-valuenow={progress}
                  className="h-[3px] overflow-hidden rounded-full bg-tint2"
                >
                  <div
                    className="h-full rounded-full bg-accent transition-[width] duration-300"
                    style={{
                      width: `${totalProgress === 0 ? 0 : (progress / totalProgress) * 100}%`,
                    }}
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
