import { Undo2, Eraser, Heart } from "lucide-react";
import { useT } from "../i18n.jsx";


const Btn = ({ children, on, className = "", ...rest }) => (
  <button
    {...rest}
    className={`cursor-pointer rounded-md border bg-card ${
      on ? "border-accent bg-tint" : "border-line"
    } ${className}`}
  >
    {children}
  </button>
);
export default function Controls({
  selectedValue,
  filled,
  onFilledChange,
  mistakes = 0,
  gameActive = false,
  canUndo = false,
  selectedLocked = false,
  onDigit,
  onUndo,
  onErase,
}) {
  const t = useT();
  const applyFilledDelta = (delta) => {
    if (!delta || !onFilledChange) return;
    onFilledChange((current) => Math.max(0, Math.min(81, current + delta)));
  };

  const handleUndo = () => applyFilledDelta(onUndo());
  const handleErase = () => applyFilledDelta(onErase());
  
    return (
    <section>
      <div
        className="flex items-center justify-between text-[9px] uppercase tracking-wide text-muted"
      >
        <span>{t("progress")}</span>
        <span className="font-medium normal-case text-ink"> {filled} / 81</span>
      </div>

      <div className="mt-1.5 h-[3px] rounded bg-line">
        <div
          className="h-full rounded bg-accent"
          style={{ width: `${(filled / 81) * 100}%` }}
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-[9px] uppercase tracking-wide text-muted">Mistakes</span>
        <div className="flex gap-1.5" aria-label={`${3 - Math.min(mistakes, 3)} hearts remaining`}>
          {[0, 1, 2].map((heart) => (
            <Heart
              key={heart}
              size={18}
              strokeWidth={1.5}
              className={heart < 3 - Math.min(mistakes, 3) ? "fill-rose-400 text-rose-400" : "text-muted"}
              aria-hidden="true"
            />
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <Btn
            key={d}
            on={selectedValue === d}
            onClick={() => applyFilledDelta(onDigit(d))}
            disabled={selectedLocked}
            className="h-[52px] py-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <div className="text-[20px] leading-none text-accent"> {d} </div>
          </Btn>
        ))}
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
        {[
          [Undo2, t("undo"), handleUndo],
          [Eraser, t("erase"), handleErase],
        ].map(([Icon, label, fn]) => (
          <Btn
            key={label}
            onClick={fn}
            disabled={label === t("undo") ? !canUndo : !gameActive || selectedLocked}
            className="flex h-[52px] flex-col items-center justify-center gap-1"
          >
            <Icon size={14} strokeWidth={1.5} className="text-accent" />
            {label}
          </Btn>
        ))}
      </div>

      <div className="mt-5">
        <p className="text-[9px] uppercase tracking-wide text-muted" > A quiet tip </p>
        <p className="mt-2 font-serif text-[13px] leading-snug text-muted">
          Look for what’s missing, not just what’s there.
        </p>
      </div>
    </section>
  );
}
