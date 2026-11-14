import { Pause, Play, RotateCcw, Swords, Loader2 } from "lucide-react";
import { useT } from "../i18n.jsx";

const LEVELS = ["Easy", "Medium", "Hard"];

const LEGEND = [
  { dot: "bg-accent", label: "Selected Cell" },
  { dot: "bg-tint2", label: "Related Cells" },
  { dot: "bg-tint ring-2 ring-rose-400", label: "Opponent Last Move" },
];

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

// thats the  borders  of  every 3x3 
const lines = (i) => {
  const row = Math.floor(i / 9);
  const column = i % 9;
  const right =
    column === 8
      ? ""
      : column % 3 === 2
        ? "border-r-[1.5px] border-r-ink/40"
        : "border-r border-r-line";
  const bottom =
    row === 8
      ? ""
      : row % 3 === 2
        ? "border-b-[1.5px] border-b-ink/40"
        : "border-b border-b-line";
  return `${right} ${bottom}`;
};

const related = (i, s) =>
  s >= 0 &&
  (Math.floor(i / 9) === Math.floor(s / 9) ||
    i % 9 === s % 9 ||
    (Math.floor(i / 27) === Math.floor(s / 27) &&
      Math.floor((i % 9) / 3) === Math.floor((s % 9) / 3)));

export default function Board({
  cells,
  sel,
  setSel,
  level,
  setLevel,
  seconds,
  paused,
  setPaused,
  onRestart,
  above,
  oppLast = -1,
  mphase = "idle",
  onFind,
  onLeave,
}) {
  const t = useT();
  const selectedRow = Math.floor(sel / 9);
  const selectedColumn = sel % 9;
  const sv = sel >= 0 ? cells[selectedRow]?.[selectedColumn]?.v ?? 0 : 0;

  return (
    <section>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-md bg-tint p-0.5 text-[10px]">
          {LEVELS.map((l) => (
            <button
              key={l}
              onClick={() => setLevel(l)}
              className={`cursor-pointer rounded px-3 py-1.5 ${l === level ? "bg-card font-medium shadow-[0_0_0_1px_var(--color-line)]" : "text-muted"}`}
            >
              {l}
            </button>
          ))}
        </div>
        <button
          onClick={mphase === "searching" || mphase === "found" || mphase === "live" ? onLeave : onFind}
          className={`flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 text-[10px] font-medium ${mphase === "live" ? "border-rose-400 text-rose-500" : "border-accent bg-tint text-accent"}`}
        >
          {mphase === "searching" ? <Loader2 size={12} className="animate-spin" /> : <Swords size={12} />}
          {mphase === "searching" ? t("searching") : mphase === "live" || mphase === "found" ? t("leave") : t("randomMatch")}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-medium tabular-nums"> {fmt(seconds)} </span>
          <button aria-label={t("restart")} title={t("restart")} onClick={onRestart} className="grid h-6 w-6 cursor-pointer place-items-center rounded border border-line bg-card">
            <RotateCcw size={10} />
          </button>
          <button
            aria-label={paused ? "Resume" : "Pause"}
            onClick={() => setPaused(!paused)}
            className="grid h-6 w-6 cursor-pointer place-items-center rounded border border-line bg-card"
          >
            {paused ? <Play size={10} /> : <Pause size={10} />}
          </button>
        </div>
      </div>

      {above}
      <div role="grid" className="grid grid-cols-9 border-[1.5px] border-ink/40 bg-card">
        {cells.flatMap((row, rowIndex) =>
          row.map((cell, columnIndex) => {
            const index = rowIndex * 9 + columnIndex;
            const background =
              index === sel
                ? "bg-accent text-white"
                : sv && cell.v === sv
                  ? "bg-tint2"
                  : related(index, sel)
                    ? "bg-tint"
                    : "";

            return (
              <button
                key={index}
                onClick={() => setSel(index)}
                className={`relative aspect-square cursor-pointer text-[22px] ${lines(index)} ${background} ${
                  index === oppLast ? "ring-2 ring-inset ring-rose-400" : ""
                } ${
                  index !== sel
                    ? cell.by === "opp"
                      ? "text-rose-500"
                      : "text-accent"
                    : ""
                }`}
              >
                {paused ? (
                  ""
                ) : (
                  cell.v || (
                    <span className="absolute inset-0.5 grid grid-cols-3 place-items-center text-[7px] leading-none text-muted">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((number) => (
                        <span key={number}> {cell.notes.includes(number) ? number : ""} </span>
                      ))}
                    </span>
                  )
                )}
              </button>
            );
          })
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-3 text-[10px] text-muted">
        {LEGEND.map(({ dot, label }) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-full ${dot}`} />
            {label}
          </span>
        ))}
      </div>
    </section>
  );
}