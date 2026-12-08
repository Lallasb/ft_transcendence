import { useCallback } from "react";
import { gameApi } from "../../api/gameApi.js";

const READY_SESSION_STATUSES = ["none", "restored", "missing"];
const ACTIVE_MATCH_PHASES = ["choosing", "searching", "live"];

export default function usePuzzleActions({
  sessionActive,
  matchPhase,
  sessionStatus,
  levelLoading,
  level,
  setLevel,
  setLevelLoading,
  setPuzzleError,
  request,
  userId,
  startGame,
  endSession,
  setSelectedCell,
  pauseTimer,
  resetTimer,
  setView,
}) {
  return useCallback(async (difficulty, force = false) => {
    if (
      levelLoading ||
      !READY_SESSION_STATUSES.includes(sessionStatus) ||
      (!force && (ACTIVE_MATCH_PHASES.includes(matchPhase) || difficulty === level))
    ) return;

    if (sessionActive) endSession();
    setLevelLoading(true);
    setPuzzleError("");
    pauseTimer();
    try {
      
      const puzzle = userId == null
        ? await gameApi.createGuestGame(difficulty)
        : await request(
            "game.start",
            {
              level: difficulty,
              numPlayers: 1,
              playerIds: [String(userId)],
            },
            { responseType: "game.started", errorType: "game.error" },
          );
      if (
        typeof puzzle?.gameId !== "string" ||
        !puzzle.gameId ||
        !Array.isArray(puzzle.grid) ||
        puzzle.grid.length !== 9 ||
        !puzzle.grid.every((row) =>
          Array.isArray(row) &&
          row.length === 9 &&
          row.every((value) => Number.isInteger(value) && value >= 0 && value <= 9),
        )
      ) {
        throw new Error("The puzzle service returned an invalid game.");
      }

      const initialGrid = puzzle.grid.map((row) =>
        row.map((value) =>
          value
            ? { value, status: "given", result: "correct" }
            : { value: "", status: "empty", result: "" },
        ),
      );

      if (!startGame(puzzle.gameId, initialGrid, {
        kind: userId == null ? "guest" : "solo",
      })) {
        throw new Error("The puzzle service did not return a game ID.");
      }
      setSelectedCell(0);
      resetTimer();
      setView("play");
      setLevel(difficulty);
    } catch (error) {
      console.error("Could not load puzzle", error);
      setPuzzleError(error.message || "Could not load puzzle.");
    } finally {
      setLevelLoading(false);
    }
  }, [
    sessionActive,
    matchPhase,
    sessionStatus,
    levelLoading,
    level,
    setLevel,
    setLevelLoading,
    setPuzzleError,
    request,
    userId,
    startGame,
    endSession,
    setSelectedCell,
    pauseTimer,
    resetTimer,
    setView,
  ]);
}
