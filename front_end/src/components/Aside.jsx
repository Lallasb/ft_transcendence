import { useContext } from "react";
import { Trophy } from "lucide-react";
import { I18n, useT } from "../i18n.jsx";

//its easy  just turn the seconsds to  a valid  format  year:mounth:day
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

// Last games played: when, how long, and how it ended.
function Journal({ items }) {
  const t = useT();
  const { lang } = useContext(I18n);

  const day = (at) => {
    const day = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5);
    
    return day === 0 ? t("today") : day === 1 ? t("yesterday") : new Date(at).toLocaleDateString(lang, { month: "short", day: "numeric" });
  };

  const title = () => t("jSolo");
  const result = { solved: "rSolved", won: "rWon", lost: "rLost" };
  const levelLabel = (level) =>
    t(({ easy: "easy", medium: "medium", hard: "hard" })[String(level).toLowerCase()] ?? "medium");

  return (
    <section className="mt-5">
      <h2 className="text-[9px] uppercase tracking-wide text-muted">{t("journal")}</h2>
      {items.length ? (
        <ul className="mt-1 divide-y divide-line">
          {items.slice(0, 5).map((game) => (
            <li key={game.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-[11px]"> {title(game)} </p>
                <p className="mt-0.5 text-[9px] text-muted"> {day(game.at)} · {levelLabel(game.level)} </p>
              </div>
              <div className="text-end">
                <p className="text-[11px] tabular-nums">{mmss(game.secs)}</p>
                <p className={`mt-0.5 text-[9px] font-medium ${game.result === "lost" ? "text-rose-400" : "text-accent"}`}>{t(result[game.result])}</p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-[10px] text-muted">{t("jEmpty")}</p>
      )}
    </section>
  );
}

// yaeh we can use an api for the real time in her
export default function Aside({ journal = [], winners = [], authenticated = false }) {
  const t = useT();
  const tickerItems = winners.length ? winners : [{ name: t("waitingWinner"), matchId: "empty" }];

  return (
    <aside>
      <div className="rounded-xl bg-tint p-4">
        <div className="flex items-center justify-between text-[8px] uppercase tracking-wide text-muted">
          <span>{t("instantWinners")}</span>
          <Trophy size={13} className="text-accent" />
        </div>
        <div className="mt-3 overflow-hidden border-y border-tint2 py-2.5">
          <div className="winner-ticker flex w-max items-center whitespace-nowrap">
            {[...tickerItems, ...tickerItems].map((winner, index) => (
              <span
                key={`${winner.matchId ?? "winner"}-${index}`}
                className="mr-8 flex items-center gap-1.5 font-serif text-[13px] text-accent"
              >
                <Trophy size={11} />
                {winner.name}
              </span>
            ))}
          </div>
        </div>
      </div>
      { authenticated ? (
      <div>
          <div className="mt-6 border-b border-line py-4">
            <Journal items={journal.slice(0, 1)} />
          </div>
      </div>) 
      :(
          <section className="mt-5 rounded-lg border border-line p-3 text-center">
          <p className="text-[10px] text-muted">{t("signInJournal")}</p>
          </section>
      )}
      <img
        src="/imgs/family.png"
        alt={t("familyAlt")}
        className="h-100 w-300 hover:bg-brightness-150 mt-4 rounded-[28px]"
      />
    </aside>
  );
}
