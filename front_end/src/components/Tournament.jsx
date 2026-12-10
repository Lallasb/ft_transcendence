import { useState } from "react";
// import Avatar from "./Avatar.jsx";
import { useT } from "../i18n.jsx";

const GRID = "grid grid-cols-[2rem_1fr] sm:grid-cols-[2rem_1fr_3rem_4rem_4rem]";
const Label = ({ children }) => <h2 className="mb-2 mt-6 text-[9px] uppercase tracking-wide text-muted"> {children} </h2>;


export default function Tournament({
  players = [],
  onOpen,
}) {
  const t = useT();
  const [shown, setShown] = useState(10);

  return (
    <div className="pb-4">
      <section className="pb-2 pt-5">
        <h1 className="font-serif text-[30px] leading-tight"> {t("tourTitle")} </h1>
        <p className="mt-2 text-[11px] text-muted"> {t("tourSub")} </p>
      </section>
      <Label>{t("trending")}</Label>
      <div className="grid gap-3 sm:grid-cols-3">
        {players.slice(0, 3).map((p, i) => (
          <button key={p.playerId} onClick={() => onOpen(p, p.rank)} className={`cursor-pointer rounded-xl border p-4 text-start ${i === 0 ? "border-accent bg-tint" : "border-line bg-card"}`}>
            <span className="font-serif text-[28px] leading-none text-accent">{p.rank} </span>
            <span className="mt-3 flex items-center gap-2 text-[12px] font-medium">
              { p.username }
            </span>
            <span className="mt-2 block text-[10px] text-muted">
              {t("wins")}: {p.wins} · {t("bestScore")}: {p.bestScore} · {t("cumulativeScore")}: {p.cumulativeScore}
            </span>
          </button>
        ))}
      </div>

      <Label>{t("topN")}</Label>
      <ul className="divide-y divide-line rounded-xl border border-line bg-card">
        <li className={`${GRID} gap-2 px-4 py-2 text-[9px] uppercase tracking-wide text-muted`}>
          <span>#</span><span>{t("player")}</span>
          <span className="hidden text-end sm:block">{t("wins")}</span>
          <span className="hidden text-end sm:block">{t("bestScore")}</span>
          <span className="hidden text-end sm:block">{t("cumulativeScore")}</span>
        </li>
        {players.slice(3, shown).map((p) => (
          <li key={p.playerId}>
            <button onClick={() => onOpen(p, p.rank)} className={`${GRID} w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-start text-[11px] hover:bg-tint`}>
              <span className="tabular-nums text-muted">{p.rank}</span>
              <span className="flex items-center gap-2">
                <span>
                  {p.username}
                  <span className="block text-[9px] text-muted sm:hidden">
                    {t("wins")}: {p.wins} · {t("bestScore")}: {p.bestScore} · {t("cumulativeScore")}: {p.cumulativeScore}
                  </span>
                </span>
              </span>
              <span className="hidden text-end tabular-nums sm:block">{p.wins}</span>
              <span className="hidden text-end tabular-nums sm:block">{p.bestScore}</span>
              <span className="hidden text-end tabular-nums sm:block">{p.cumulativeScore}</span>
            </button>
          </li>
        ))}
      </ul>
      {shown < players.length && (
        <button onClick={() => setShown((s) => Math.min(players.length, s + 20))} className="mx-auto mt-4 block cursor-pointer rounded-md border border-line px-4 py-2 text-[11px] text-accent">
          {t("showMore")}
        </button>
      )}
    </div>
  );
}
