import { useCallback } from "react";

export default function useGameActions({
  grid,
  selectedCell,
  sendMove,
  undoMove,
  resetSocketGame,
  clearGame,
  initialFilledRef,
  progressHistoryRef,
  setFilled,
  setSelectedCell,
  resetTimer,
  pauseTimer,
  journal,
}) {
  const resetGame = useCallback(() => {
    resetSocketGame();
    progressHistoryRef.current = [];
    setFilled(initialFilledRef.current);
    setSelectedCell(0);
    resetTimer();
  }, [
    resetSocketGame,
    progressHistoryRef,
    initialFilledRef,
    setFilled,
    setSelectedCell,
    resetTimer,
  ]);

  const finishGame = useCallback((result) => {
    journal.add(result).catch((error) => {
      console.error("Could not save match result", error);
    });
    clearGame();
    setSelectedCell(0);
    pauseTimer();
  }, [journal.add, clearGame, setSelectedCell, pauseTimer]);

  const submitProgressMove = useCallback(async (value) => {
    const row = Math.floor(selectedCell / 9);
    const column = selectedCell % 9;
    const wasFilled = Boolean(grid[row]?.[column]?.value);
    if (!await sendMove(row, column, value)) return 0;

    progressHistoryRef.current.push({ row, column, wasFilled });
    return Number(Boolean(value)) - Number(wasFilled);
  }, [grid, selectedCell, sendMove, progressHistoryRef]);

  const undoProgressMove = useCallback(async () => {
    const previousMove = progressHistoryRef.current.pop();
    if (!previousMove) {
      await undoMove();
      return 0;
    }

    if (!await undoMove()) {
      progressHistoryRef.current.push(previousMove);
      return 0;
    }
    const isFilled = Boolean(
      grid[previousMove.row]?.[previousMove.column]?.value,
    );
    return Number(previousMove.wasFilled) - Number(isFilled);
  }, [grid, undoMove, progressHistoryRef]);

  return { resetGame, finishGame, submitProgressMove, undoProgressMove };
}
