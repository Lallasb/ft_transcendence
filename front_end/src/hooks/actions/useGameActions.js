import { useCallback } from "react";

export default function useGameActions({
  selectedCell,
  sendMove,
  resetSocketGame,
  clearGame,
  setSelectedCell,
  resetTimer,
  pauseTimer,
  journal,
}) {
  const resetGame = useCallback((options) => {
    resetSocketGame(options);
    setSelectedCell(0);
    resetTimer();
  }, [resetSocketGame, setSelectedCell, resetTimer]);

  const finishGame = useCallback((result) => {
    journal.add(result).catch((error) => {
      console.error("Could not save match result", error);
    });
    clearGame();
    setSelectedCell(0);
    pauseTimer();
  }, [journal.add, clearGame, setSelectedCell, pauseTimer]);

  const submitMove = useCallback(async (value) => {
    const row = Math.floor(selectedCell / 9);
    const column = selectedCell % 9;
    return sendMove(row, column, value);
  }, [selectedCell, sendMove]);

  return { resetGame, finishGame, submitMove };
}
