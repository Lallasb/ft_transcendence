import { useCallback } from "react";
import { tr } from "../../i18n.jsx";

export default function useMatchActions({
  match,
  matchPhase,
  sessionActive,
  grid,
  level,
  changeLevel,
  resetGame,
  lang,
}) {
  const confirm = useCallback(
    (key) => window.confirm(tr(lang, key)),
    [lang],
  );

  const restart = useCallback(() => {
    if (!sessionActive) return;
    if (match.match?.phase === "live" && match.match.mode !== "solo") return;
    if (!confirm("restartAsk")) return;
    if (!match.match || match.match.mode === "solo") {
      resetGame({ preserveMistakes: true });
      return;
    }
    if (matchPhase !== "idle") match.leave({ deferGameLeave: true });
    changeLevel(match.match?.level ?? level, true);
  }, [sessionActive, match.match, confirm, matchPhase, match.leave, changeLevel, resetGame, level]);

  const findMatch = useCallback(() => {
    const hasProgress = grid.some((row) =>
      row.some((cell) => ["correct", "error", "pending"].includes(cell.status)),
    );
    if (hasProgress && !confirm("restartAsk")) return;
    match.start();
  }, [grid, confirm, match.start]);

  return { restart, findMatch };
}
