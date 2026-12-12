import { RotateCcw, Swords, Loader2 } from "lucide-react";
import { useT, useTError } from "../i18n.jsx";

const LEVELS = [["Easy", "easy"], ["Medium", "medium"], ["Hard", "hard"]];

const LEGEND = [
  { dot: "bg-board-selected", label: "selectedCell" },
  { dot: "bg-board-related", label: "relatedCells" },
  { dot: "bg-red-300", label: "mistake" },
];

const fmt = (seconds) =>
  `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

const lines = (index) => {
  const row = Math.floor(index / 9);
  const column = index % 9;
  const right =
    column === 8
      ? ""
      : column % 3 === 2
        ? "border-r-2 border-r-board-grid-strong"
        : "border-r border-r-board-grid";
  const bottom =
    row === 8
      ? ""
      : row % 3 === 2
        ? "border-b-2 border-b-board-grid-strong"
        : "border-b border-b-board-grid";
  return `${right} ${bottom}`;
};

const related = (index, selected) =>
  selected >= 0 &&
  (Math.floor(index / 9) === Math.floor(selected / 9) ||
    index % 9 === selected % 9 ||
    (Math.floor(index / 27) === Math.floor(selected / 27) &&
      Math.floor((index % 9) / 3) === Math.floor((selected % 9) / 3)));

export default function Board({
  cells,
  sel,
  setSel,
  level,
  setLevel,
  seconds,
  onRestart,
  above,
  mphase = "idle",
  onFind,
  onLeave,
  guestGameActive = false,
  onLeaveGame,
  matchDisabled = false,
  levelDisabled = false,
  restartDisabled = false,
  levelLoading = false,
  puzzleError = "",
  gameError = "",
  onRetryPuzzle,
}) {
  const t = useT();
  const tError = useTError();
  const selectedRow = Math.floor(sel / 9);
  const selectedColumn = sel % 9;
  const selectedValue =  sel >= 0 ? cells[selectedRow]?.[selectedColumn]?.value ?? 0 : 0;
  const guestGameLeave = guestGameActive && mphase === "idle";
  const showLeave = mphase === "live" || guestGameLeave;
  return (
    <section className="relative">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex rounded-md bg-tint p-0.5 text-[10px]">
          {LEVELS.map(([difficulty, labelKey]) => (
            <button
              key={difficulty}
              disabled={levelDisabled || levelLoading}
              onClick={() => setLevel(difficulty)}
              className={`${levelDisabled || levelLoading ? "cursor-not-allowed opacity-40" : "cursor-pointer"} rounded px-3 py-1.5 ${difficulty === level ? "bg-card font-medium shadow-[0_0_0_1px var(--color-line)]" : "text-muted"}`}
            >
              {t(labelKey)}
            </button>
          ))}
        </div>
        <button
          onClick={guestGameLeave ? onLeaveGame : ["choosing", "searching", "live", "error"].includes(mphase) ? onLeave : onFind}
          disabled={matchDisabled}
          className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-[10px] font-medium ${matchDisabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"} ${showLeave ? "border-rose-400 text-rose-500" : "border-accent bg-tint text-accent"}`}
        >
          {mphase === "searching" ? <Loader2 size={12} className="animate-spin" /> : <Swords size={12} />}
          {mphase === "searching"
            ? t("searching")
            : mphase === "choosing" || mphase === "error"
              ? t("cancel")
              : showLeave
                ? t("leave")
                : t("randomMatch")}
        </button>
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-medium tabular-nums"> {fmt(seconds)} </span>
          <button aria-label={t("restart")} title={t("restart")} onClick={onRestart} disabled={restartDisabled} className={`grid h-6 w-6 place-items-center rounded border border-line bg-card ${restartDisabled ? "cursor-not-allowed opacity-40" : "cursor-pointer"}`}>
            <RotateCcw size={10} />
          </button>
        </div>
      </div>

      {above}
      {puzzleError && (
        <div
          role="alert"
          className="mb-2 flex items-center justify-between gap-3 rounded-md bg-rose-500/10 px-3 py-2 text-[11px] text-rose-500"
        >
          <span>{t("puzzleLoadFailed").replace("{error}", tError(puzzleError, "errTryAgain"))}</span>
          <button
            type="button"
            onClick={onRetryPuzzle}
            disabled={levelLoading}
            className="shrink-0 cursor-pointer font-medium underline disabled:cursor-wait disabled:opacity-60"
          >
            {t("retry")}
          </button>
        </div>
      )}
      {gameError && !puzzleError && (
        <div
          role="alert"
          className="mb-2 rounded-md bg-rose-500/10 px-3 py-2 text-[11px] text-rose-500"
        >
          {tError(gameError, "moveFailed")}
        </div>
      )}
      
      <div role="grid" dir="ltr" className="grid grid-cols-9 border-2 border-board-grid-strong bg-board-cell">
        {cells.flatMap((row, rowIndex) =>
          row.map((cell, columnIndex) => {
            const index = rowIndex * 9 + columnIndex;
            const isRelated =
              related(index, sel) ||
              Boolean(selectedValue && cell.value === selectedValue);
            const background =
              index === sel
                ? "bg-board-selected text-board-selected-text"
                : isRelated
                  ? "bg-board-related"
                  : "";
            const statusClass =
              cell.status === "correct"
                ? `font-medium ${index === sel ? "text-board-selected-text" : "text-emerald-600"}`
                : cell.status === "given"
                  ? "font-medium"
                  : cell.status === "error"
                    ? index === sel
                      ? "text-board-selected-text"
                      : "bg-rose-500"
                    : index !== sel
                      ? "text-accent"
                      : "";

            return (
              <button
                key={index}
                onClick={() => setSel(index)}
                className={`relative aspect-square cursor-pointer text-[22px] ${lines(index)} ${background} ${statusClass}`}
              >
                {cell.value || ""}
              </button>
            );
          })
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line pb-3 text-[10px] text-muted">
        {LEGEND.map(({ dot, label }) => (
          <span key={label} className="flex items-center gap-1.5">
            <span className={`h-3 w-3 rounded-full ${dot}`} />
            {t(label)}
          </span>
        ))}
      </div>
    </section>
  );
}
