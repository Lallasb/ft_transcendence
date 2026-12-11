import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { gameApi } from "../api/gameApi.js";
import { useWebSocket } from "../websocket/WebSocketContext.jsx";

const SIZE = 9;

const isMoveResponse = (response) =>
  response &&
  typeof response.valid === "boolean" &&
  Number.isInteger(response.mistakes) &&
  response.mistakes >= 0 &&
  typeof response.finished === "boolean" &&
  typeof response.win === "boolean";

// Closing a guest game is cleanup. If it is already gone (404) or the server
// refuses it after sign-in (400/409), there is nothing left to do.
const releaseGuestGame = (gameId) => {
  gameApi.leaveGuestGame(gameId).catch((error) => {
    if ([400, 404, 409].includes(error?.status)) return;
    console.error("Could not close guest game", error);
  });
};

const emptyGrid = () =>
  Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ value: "", status: "empty" })),
  );

const toInitialGrid = (grid) =>
  grid.map((row) =>
    row.map((value) =>
      Number(value)
        ? { value: Number(value), status: "given", result: "correct" }
        : { value: "", status: "empty", result: "" },
    ),
  );

const toCurrentGrid = (initial, board) =>
  initial.map((row, r) =>
    row.map((cell, c) => {
      if (cell.status === "given") return cell;
      const value = Number(board[r][c]) || 0;
      return value
        ? { value, status: "correct", result: "correct" }
        : { value: "", status: "empty", result: "" };
    }),
  );

export default function useGameSocket() {
  const {
    send,
    request,
    subscribe,
    connected,
    ready,
    authenticate,
    disconnect,
  } = useWebSocket();
  const gameIdRef = useRef(null);
  const gameTypeRef = useRef("match");
  const moveInFlightRef = useRef(false);
  const moveRequestIdRef = useRef(null);
  const moveSequenceRef = useRef(0);
  const initialGridRef = useRef(emptyGrid());
  const historyRef = useRef([]);

  const [sessionActive, setSessionActive] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [grid, setGrid] = useState(emptyGrid);
  const [mistakes, setMistakes] = useState(0);
  const [gameError, setGameError] = useState("");
  const [gameExpired, setGameExpired] = useState(false);
  const [lastOpponentMove, setLastOpponentMove] = useState(null);

  const updateCell = useCallback((row, col, cell) =>
    setGrid((g) =>
      g.map((cells, r) => (r === row ? cells.map((c, i) => (i === col ? cell : c)) : cells)),
    ), []);

  const startGame = useCallback((id, initialGrid, { kind = "match" } = {}) => {
    if (!id) return false;
    gameIdRef.current = id;
    gameTypeRef.current = kind;
    initialGridRef.current = initialGrid ?? emptyGrid();
    historyRef.current = [];
    moveInFlightRef.current = false;
    moveRequestIdRef.current = null;
    setCanUndo(false);
    setGameCompleted(false);
    setGameWon(false);
    setGameError("");
    setGameExpired(false);
    setGrid(initialGridRef.current);
    setMistakes(0);
    setSessionActive(true);
    return true;
  }, []);

  const restoreMatch = useCallback(({ gameId, initialGrid, grid: currentGrid, mistakes: count }) => {
    gameIdRef.current = gameId;
    gameTypeRef.current = "match";
    initialGridRef.current = initialGrid;
    historyRef.current = [];
    moveInFlightRef.current = false;
    moveRequestIdRef.current = null;
    setCanUndo(false);
    setGameCompleted(false);
    setGameWon(false);
    setGameError("");
    setGameExpired(false);
    setGrid(currentGrid);
    setMistakes(count);
    setSessionActive(true);
  }, []);

  const restoreGame = useCallback(({ gameId, initialGrid, grid: currentGrid, mistakes: count }) => {
    if (
      typeof gameId !== "string" ||
      !gameId
    ) return false;
    const initialCells = toInitialGrid(initialGrid);
    gameIdRef.current = gameId;
    gameTypeRef.current = "solo";
    initialGridRef.current = initialCells;
    historyRef.current = [];
    moveInFlightRef.current = false;
    moveRequestIdRef.current = null;
    setCanUndo(false);
    setGameCompleted(false);
    setGameWon(false);
    setGameError("");
    setGameExpired(false);
    setGrid(toCurrentGrid(initialCells, currentGrid));
    setMistakes(Number(count) || 0);
    setSessionActive(true);
    return true;
  }, []);

  useEffect(() => {
    const offResult = subscribe("game.result", (message) => {
      if (message.gameId !== gameIdRef.current) return;
      const row = Number(message.row);
      const col = Number(message.col);
      const value = Number(message.value);
      if (
        !Number.isInteger(row) || row < 0 || row >= SIZE ||
        !Number.isInteger(col) || col < 0 || col >= SIZE ||
        !Number.isInteger(value) || value < 0 || value > SIZE
      ) return;

      updateCell(row, col, value === 0
        ? { value: "", status: "empty", result: "" }
        : {
            value,
            status: message.correct ? "correct" : "error",
            result: message.correct ? "correct" : "error",
          });
      setMistakes(Number(message.mistakes) || 0);
      if (message.requestId === moveRequestIdRef.current) {
        moveInFlightRef.current = false;
        moveRequestIdRef.current = null;
      }
      if (message.playerId || message.opponentMove) {
        setLastOpponentMove({
          playerId: message.playerId ?? null,
          row,
          col,
          value: message.value,
          correct: Boolean(message.correct),
        });
      }
      if (message.finished) {
        setGameCompleted(true);
        setGameWon(Boolean(message.win));
      }
    });

    // Only react when a game is actually active. A "not found" answer to a
    // resume request after sign-in has no game to expire.
    const offNotFound = subscribe("game.not_found", (message) => {
      if (!gameIdRef.current) return;
      if (!message.gameId || message.gameId === gameIdRef.current) {
        moveInFlightRef.current = false;
        moveRequestIdRef.current = null;
        setGameExpired(true);
      }
    });

    const offError = subscribe("game.error", (message) => {
      if (!gameIdRef.current) return;
      if (!message.gameId || message.gameId === gameIdRef.current) {
        if (message.requestId === moveRequestIdRef.current) {
          moveInFlightRef.current = false;
          moveRequestIdRef.current = null;
        }
        if (message.code === "GAME_NOT_FOUND") setGameExpired(true);
        setGameError(message.message || "The game request failed.");
      }
    });

    return () => {
      offResult();
      offNotFound();
      offError();
    };
  }, [subscribe, updateCell]);

  const endSession = useCallback(() => {
    const gameId = gameIdRef.current;
    if (gameId && gameTypeRef.current === "guest") {
      releaseGuestGame(gameId);
    } else if (gameId) {
      send("game.leave", { gameId });
    }
    gameIdRef.current = null;
    gameTypeRef.current = "match";
    historyRef.current = [];
    moveInFlightRef.current = false;
    moveRequestIdRef.current = null;
    setCanUndo(false);
    setGameCompleted(false);
    setGameWon(false);
    setGameError("");
    setGameExpired(false);
    setGrid(emptyGrid());
    setMistakes(0);
    setSessionActive(false);
  }, [send]);

  const sendMove = useCallback(async (row, col, raw) => {
    const id = gameIdRef.current;
    const cell = grid[row]?.[col];
    if (!id || !cell || cell.status === "correct" || cell.status === "given") return false;

    const value = raw === "" ? 0 : Number(raw);
    if (value === 0 && !cell.value) return false;
    setGameError("");

    if (gameTypeRef.current === "match") {
      if (!send("game.move", { gameId: id, row, col, value })) return false;
      historyRef.current.push({ row, col, cell });
      setCanUndo(true);
      updateCell(
        row,
        col,
        value
          ? { value, status: "pending", result: "" }
          : { value: "", status: "empty", result: "" },
      );
      return true;
    }

    if (moveInFlightRef.current) return false;
    moveInFlightRef.current = true;
    const requestId = `game-move-${Date.now()}-${++moveSequenceRef.current}`;
    moveRequestIdRef.current = requestId;
    try {
      if (gameTypeRef.current === "guest") {
        const result = await gameApi.submitGuestMove(id, row, col, value);
        if (gameIdRef.current !== id) return false;
        if (!isMoveResponse(result)) {
          throw new Error("The puzzle service returned an invalid move response.");
        }
        updateCell(row, col, value === 0
          ? { value: "", status: "empty", result: "" }
          : {
              value,
              status: result.valid ? "correct" : "error",
              result: result.valid ? "correct" : "error",
            });
        setMistakes(result.mistakes);
        if (result.finished) {
          setGameCompleted(true);
          setGameWon(Boolean(result.win));
        }
      } else {
        await request(
          "game.move",
          { gameId: id, row, col, value, requestId },
          { responseType: "game.result", errorType: "game.error" },
        );
        if (gameIdRef.current !== id) return false;
      }
      historyRef.current.push({ row, col, cell });
      setCanUndo(true);
      return true;
    } catch (error) {
      if (gameIdRef.current === id) {
        if (error.code === "GAME_NOT_FOUND" || error.status === 404) {
          setGameExpired(true);
        }
        setGameError(error.message || "Could not submit the move.");
      }
      return false;
    } finally {
      if (moveRequestIdRef.current === requestId) {
        moveInFlightRef.current = false;
        moveRequestIdRef.current = null;
      }
    }
  }, [grid, request, send, updateCell]);

  const undoMove = useCallback(async () => {
    const id = gameIdRef.current;
    if (moveInFlightRef.current) return false;
    const prev = historyRef.current.pop();
    if (!id || !prev) return false;

    const value = prev.cell.status === "correct" ? Number(prev.cell.value) : 0;
    if (gameTypeRef.current === "match") {
      if (!send("game.move", { gameId: id, row: prev.row, col: prev.col, value })) {
        historyRef.current.push(prev);
        return false;
      }
      updateCell(prev.row, prev.col, prev.cell);
      setCanUndo(historyRef.current.length > 0);
      return true;
    }

    if (gameTypeRef.current === "guest") {
      moveInFlightRef.current = true;
      setGameError("");
      try {
        const result = await gameApi.submitGuestMove(id, prev.row, prev.col, value);
        if (gameIdRef.current !== id) return false;
        if (!isMoveResponse(result)) {
          throw new Error("The puzzle service returned an invalid move response.");
        }
        updateCell(prev.row, prev.col, prev.cell);
        setMistakes(result.mistakes);
        if (result.finished) {
          setGameCompleted(true);
          setGameWon(Boolean(result.win));
        }
        setCanUndo(historyRef.current.length > 0);
        return true;
      } catch (error) {
        if (gameIdRef.current === id) {
          historyRef.current.push(prev);
          if (error.code === "GAME_NOT_FOUND" || error.status === 404) {
            setGameExpired(true);
          }
          setGameError(error.message || "Could not undo the move.");
        }
        return false;
      } finally {
        moveInFlightRef.current = false;
      }
    }

    moveInFlightRef.current = true;
    const requestId = `game-move-${Date.now()}-${++moveSequenceRef.current}`;
    moveRequestIdRef.current = requestId;
    setGameError("");
    try {
      await request(
        "game.move",
        { gameId: id, row: prev.row, col: prev.col, value, requestId },
        { responseType: "game.result", errorType: "game.error" },
      );
      if (gameIdRef.current !== id) return false;
    } catch (error) {
      if (moveRequestIdRef.current === requestId) moveRequestIdRef.current = null;
      if (gameIdRef.current === id) {
        historyRef.current.push(prev);
        if (error.code === "GAME_NOT_FOUND" || error.status === 404) {
          setGameExpired(true);
        }
        setGameError(error.message || "Could not undo the move.");
      }
      return false;
    } finally {
      if (moveRequestIdRef.current === requestId) {
        moveInFlightRef.current = false;
        moveRequestIdRef.current = null;
      }
    }
    updateCell(prev.row, prev.col, prev.cell);
    setCanUndo(historyRef.current.length > 0);
    return true;
  }, [request, send, updateCell]);

  const resetGame = useCallback(({ preserveMistakes = false } = {}) => {
    historyRef.current = [];
    setCanUndo(false);
    setGameCompleted(false);
    setGameWon(false);
    if (!preserveMistakes) setMistakes(0);
    setGrid(initialGridRef.current);
  }, []);

  const clearGame = useCallback(() => {
    const gameId = gameIdRef.current;
    if (gameId && gameTypeRef.current === "guest"  && !gameCompleted) releaseGuestGame(gameId);
    gameIdRef.current = null;
    gameTypeRef.current = "match";
    historyRef.current = [];
    moveInFlightRef.current = false;
    moveRequestIdRef.current = null;
    setCanUndo(false);
    setGameCompleted(false);
    setGameWon(false);
    setMistakes(0);
    setGameError("");
    setGameExpired(false);
    setSessionActive(false);
    setGrid(emptyGrid());
  }, [gameCompleted]);


  const value = useMemo(() => ({
    send,
    request,
    authenticate,
    disconnect,
    subscribe,
    connected,
    ready,
    sessionActive,
    gameCompleted,
    gameWon,
    canUndo,
    grid,
    mistakes,
    gameError,
    gameExpired,
    lastOpponentMove,
    startGame,
    restoreGame,
    restoreMatch,
    endSession,
    sendMove,
    undoMove,
    resetGame,
    clearGame,
  }), [
    send,
    request,
    authenticate,
    disconnect,
    subscribe,
    connected,
    ready,
    sessionActive,
    gameCompleted,
    gameWon,
    canUndo,
    grid,
    mistakes,
    gameError,
    gameExpired,
    lastOpponentMove,
    startGame,
    restoreGame,
    restoreMatch,
    endSession,
    sendMove,
    undoMove,
    resetGame,
    clearGame,
  ]);

  return value;
}
