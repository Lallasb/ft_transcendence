import { useCallback } from "react";
import { tr } from "../../i18n.jsx";

export default function useMatchActions({
  match,
  matchPhase,
  user,
  grid,
  resetGame,
  lang,
  openAuth,
}) {
  const confirm = useCallback(
    (key) => window.confirm(tr(lang, key)),
    [lang],
  );

  const startMatch = useCallback(() => match.start(), [match.start]);

  const restart = useCallback(() => {
    if (!confirm("restartAsk")) return;
    if (matchPhase === "done") match.leave();
    resetGame();
  }, [confirm, matchPhase, match.leave, resetGame]);

  const findMatch = useCallback(() => {
    if (!user) return openAuth();
    const hasProgress = grid.some((row) => row.some((cell) => cell.value));
    if (hasProgress && !confirm("restartAsk")) return;
    startMatch();
  }, [user, openAuth, grid, confirm, startMatch]);

  return { restart, findMatch };
}
