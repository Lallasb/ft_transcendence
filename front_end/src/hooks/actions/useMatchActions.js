import { useCallback } from "react";
import { tr } from "../../i18n.jsx";

export default function useMatchActions({
  match,
  matchPhase,
  grid,
  level,
  changeLevel,
  lang,
}) {
  const confirm = useCallback(
    (key) => window.confirm(tr(lang, key)),
    [lang],
  );

  const startMatch = useCallback(() => match.start(), [match.start]);

  const restart = useCallback(() => {
    if (!confirm("restartAsk")) return;
    if (matchPhase !== "idle") match.leave();
    changeLevel(level, true);
  }, [confirm, matchPhase, match.leave, changeLevel, level]);

  const findMatch = useCallback(() => {
    const hasProgress = grid.some((row) =>
      row.some((cell) => ["correct", "error", "pending"].includes(cell.status)),
    );
    if (hasProgress && !confirm("restartAsk")) return;
    startMatch();
  }, [grid, confirm, startMatch]);

  return { restart, findMatch };
}
