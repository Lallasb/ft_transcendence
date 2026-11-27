import { useT } from "../i18n.jsx";
import { UserRound, Users, UsersRound } from "lucide-react";

export default function MatchBar({
  m,
  onPick,
}) {
  const t = useT();

  if (m.phase === "found") {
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

  return null;
}
