import { useState } from "react";
import Avatar from "./Avatar.jsx";
import { useT } from "../i18n.jsx";

const rate = (p) => Math.round((p.wins / Math.max(1, p.played)) * 100);
const GRID = "grid grid-cols-[2rem_1fr_3rem_3.5rem] sm:grid-cols-[2rem_1fr_3.5rem_3rem_3.5rem_4rem]";
const Label = ({ children }) => <h2 className="mb-2 mt-6 text-[9px] uppercase tracking-wide text-muted"> {children} </h2>;

export default function Tournament({
  me,
  players = [],
  standing,
  loading = false,
  error = null,
  onOpen,
  onSignIn,
}) {
  const t = useT();
  const [shown, setShown] = useState(10);
  const myRank = standing?.rank ?? 0;

  return (
    <div className="pb-4">
      <section className="pb-2 pt-5">
        <h1 className="font-serif text-[30px] leading-tight"> {t("tourTitle")} </h1>
        <p className="mt-2 text-[11px] text-muted"> {t("tourSub")} </p>
      </section>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-card px-4 py-3 text-[11px]">
        {me ? (
          <>
            <span>
              {t("standing")}: <b className="font-medium text-accent">{myRank}</b> ·{" "}
              {me.score.toLocaleString()} {t("pts")}
            </span>
            <button
              onClick={() => onOpen(me, myRank, true)}
              className="cursor-pointer font-medium text-accent"
            >
              {t("openProfile")}
            </button>
          </>
        ) : (
          <>
            <span className="text-muted">{t("signInRank")}</span>
            <button onClick={onSignIn} className="cursor-pointer font-medium text-accent">
              {t("signin")}
            </button>
          </>
        )}
      </div>

      {loading && <p className="mt-6 text-[10px] text-muted">{t("loadingLeaderboard")}</p>}
      {error && <p className="mt-6 text-[10px] text-rose-400">{error.message || t("leaderboardLoadFailed")}</p>}
      {!loading && !error && !players.length && (
        <p className="mt-6 text-[10px] text-muted">{t("noLeaderboardData")}</p>
      )}

      <Label>{t("trending")}</Label>
      <div className="grid gap-3 sm:grid-cols-3">
        {players.slice(0, 3).map((p, i) => (
          <button key={i} onClick={() => onOpen(p, i + 1)} className={`cursor-pointer rounded-xl border p-4 text-start ${i === 0 ? "border-accent bg-tint" : "border-line bg-card"}`}>
            <span className="font-serif text-[28px] leading-none text-accent">{i + 1} </span>
            <span className="mt-3 flex items-center gap-2 text-[12px] font-medium"><Avatar src={p.avatarUrl} name={p.nick} size={26} /> {p.nick} </span>
            <span className="mt-2 block text-[10px] text-muted">  {p.score.toLocaleString()} {t("pts")} · {p.wins} {t("wins")} · {p.losses} {t("losses")} </span>
          </button>
        ))}
      </div>

      <Label>{t("topN")}</Label>
      <ul className="divide-y divide-line rounded-xl border border-line bg-card">
        <li className={`${GRID} gap-2 px-4 py-2 text-[9px] uppercase tracking-wide text-muted`}>
          <span>#</span><span>{t("colPlayer")}</span>
          <span className="hidden text-end sm:block">{t("played")}</span>
          <span className="text-end">{t("wins")}</span>
          <span className="hidden text-end sm:block">{t("winRate")}</span>
          <span className="text-end">{t("score")}</span>
        </li>
        {players.slice(3, shown).map((p, k) => (
          <li key={k}>
            <button onClick={() => onOpen(p, k + 4)} className={`${GRID} w-full cursor-pointer items-center gap-2 px-4 py-2.5 text-start text-[11px] hover:bg-tint`}>
              <span className="tabular-nums text-muted">{k + 4}</span>
              <span className="flex items-center gap-2">
                <Avatar src={p.avatarUrl} name={p.nick} size={22} />
                {p.nick}
              </span>
              <span className="hidden text-end tabular-nums sm:block">{p.played}</span>
              <span className="text-end tabular-nums">{p.wins}</span>
              <span className="hidden text-end tabular-nums sm:block">{rate(p)}%</span>
              <span className="text-end font-medium tabular-nums">{p.score.toLocaleString()}</span>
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
