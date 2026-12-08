import { useCallback } from "react";
import { tr } from "../../i18n.jsx";

export default function useMatchActions({
  match,
  matchPhase,
  sessionActive,
  grid,
  level,
  changeLevel,
  lang,
}) {
  const confirm = useCallback(
    (key) => window.confirm(tr(lang, key)),
    [lang],
  );

  const restart = useCallback(() => {
    if (!sessionActive) return;
    if (!confirm("restartAsk")) return;
    if (matchPhase !== "idle") match.leave({ deferGameLeave: true });
    changeLevel(level, true);
  }, [sessionActive, confirm, matchPhase, match.leave, changeLevel, level]);

  const findMatch = useCallback(() => {
    const hasProgress = grid.some((row) =>
      row.some((cell) => ["correct", "error", "pending"].includes(cell.status)),
    );
    if (hasProgress && !confirm("restartAsk")) return;
    match.start();
  }, [grid, confirm, match.start]);

  return { restart, findMatch };
}
