import { useCallback } from "react";
import { getPuzzle } from "../../api/puzzleApi.js";

export default function usePuzzleActions({
  sessionActive,
  matchPhase,
  levelLoading,
  level,
  setLevel,
  setLevelLoading,
  resetSocketGame,
  initialFilledRef,
  progressHistoryRef,
  setFilled,
  setSelectedCell,
  resetAndPauseTimer,
  setView,
}) {
  return useCallback(async (difficulty, force = false) => {
    if (
      sessionActive ||
      ["choosing", "searching", "live"].includes(matchPhase) ||
      levelLoading ||
      (!force && difficulty === level)
    ) return;

    setLevelLoading(true);
    try {
      const puzzle = await getPuzzle(difficulty);
      initialFilledRef.current = puzzle.filled;
      progressHistoryRef.current = [];
      setFilled(puzzle.filled);
      const initialGrid = puzzle.grid.map((row) =>
        row.map((value) =>
          value
            ? { value, status: "given", result: "correct" }
            : { value: "", status: "empty", result: "" },
        ),
      );

      resetSocketGame(initialGrid);
      setSelectedCell(0);
      resetAndPauseTimer();
      setView("play");
    } catch (error) {
      console.error("Could not load puzzle", error);
    } finally {
      setLevelLoading(false);
      setLevel(difficulty);
    }
  }, [
    sessionActive,
    matchPhase,
    levelLoading,
    level,
    setLevel,
    setLevelLoading,
    resetSocketGame,
    initialFilledRef,
    progressHistoryRef,
    setFilled,
    setSelectedCell,
    resetAndPauseTimer,
    setView,
  ]);
}
