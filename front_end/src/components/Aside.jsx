import { useContext } from "react";
import { Sun, Check, BarChart2 } from "lucide-react";
import { I18n, useT } from "../i18n.jsx";

//its a static week ,please god giv me some power to finish that part tooo ,i am daying
const DAYS = [["M", 19], ["T", 20], ["W", 21], ["T", 22], ["F", 23], ["S", 24], ["S", 25]];

//its easy  just turn the seconsds to  a valid  format  year:mounth:day
const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

// Last games played: who with/against, when, how long, and how it ended.
function Journal({ items }) {
  const t = useT();
  const { lang } = useContext(I18n);

  const day = (at) => {
    const day = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(at).setHours(0, 0, 0, 0)) / 864e5);
    return day === 0 ? t("today") : day === 1 ? t("yesterday") : new Date(at).toLocaleDateString(lang, { month: "short", day: "numeric" });
  };

  const title = (game) => (game.mode === "solo" ? t("jSolo") : t(game.mode === "coop" ? "jWith" : "jAgainst").replace("{n}", game.opp));
  const result = { solved: "rSolved", won: "rWon", lost: "rLost" };

  return (
    <section className="mt-5">
      <h2 className="text-[9px] uppercase tracking-wide text-muted">{t("journal")}</h2>
      {items.length ? (
        <ul className="mt-1 divide-y divide-line">
          {items.slice(0, 5).map((game) => (
            <li key={game.id} className="flex items-center justify-between py-2.5">
              <div>
                <p className="text-[11px]"> {title(game)} </p>
                <p className="mt-0.5 text-[9px] text-muted"> {day(game.at)} · {game.level} </p>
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
export default function Aside({ journal = [], solved = 42 }) {
  return (
    <aside>
      <div className="rounded-xl bg-tint p-4">
        <div className="flex items-center justify-between text-[8px] uppercase tracking-wide text-muted">
          <span> The daily challenge </span>
          <Sun size={13} className="text-accent" />
        </div>
        <div className="mt-3 flex items-end gap-2">
          <span className="font-serif text-[40px] leading-none text-accent"> 22 </span>
          <div className="pb-0.5 text-[9px] text-muted">
            <p className="font-medium text-accent"> October 2026 </p>
            <p> Thursday edition </p>
          </div>
        </div>
        <p className="mt-4 font-serif text-[14px] leading-snug"> A fresh perspective, nine squares at a time . </p>
        <div className="mt-4 flex justify-between border-t border-tint2 pt-2.5 text-[8px]">
          <span className="flex items-center gap-1 font-medium text-accent"><i className="h-1 w-1 rounded-full bg-accent" /> In progress </span>
          <span className="text-muted"> Medium </span>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between text-[9px] uppercase tracking-wide text-muted">
        <span> Your little ritual </span>
        <BarChart2 size={12} />
      </div>
      <p className="mt-3 text-[11px] ">
        <span className="mr-1 font-serif text-[18px]"> 7 </span> day streak
        <span className="ml-2 text-[9px] text-muted"> Keep it going . </span>
      </p>
      <div className="mt-3 flex justify-between border-b border-line pb-5">
        {DAYS.map(([l, day], i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 text-[8px] text-muted">
            {l}
            <span
              className={`grid h-[22px] w-[22px] place-items-center rounded-full border text-[8px] ${
                i < 3 ? "border-accent bg-accent text-white" : i === 3 ? "border-accent bg-tint text-accent" : "border-line"
              }`}
            >
              {i < 3 ? <Check size={11} strokeWidth={2.5} /> : day}
            </span>
          </div>
        ))}
      </div>

      <div className="flex border-b border-line py-4">
        <div className="flex-1">
          <p className="font-serif text-[20px] leading-none"> {solved} </p>
          <p className="mt-1 text-[8px] text-muted"> Puzzles solved </p>
        </div>
        <div className="flex-1 border-l border-line pl-4">
          <p className="font-serif text-[20px] leading-none"> 08:32 </p>
          <p className="mt-1 text-[8px] text-muted"> Avg. time · Medium </p>
        </div>
      </div>

      <Journal items={journal} />
    </aside>
  );
}
