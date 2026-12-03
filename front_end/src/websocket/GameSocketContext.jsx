import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { authApi } from "../api/authApi.js";
import { apiRequest } from "../api/client.js";

const SIZE = 9;
const SocketContext = createContext(null);

const emptyGrid = () =>
  Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ value: "", status: "empty" })),
  );

export function GameSocketProvider({ children }) {

  const socketRef = useRef(null);
  const gameIdRef = useRef(null);
  const gameTransportRef = useRef("websocket");
  const localPlayerIdRef = useRef(null);
  const moveInFlightRef = useRef(false);
  const initialGridRef = useRef(emptyGrid());
  const historyRef = useRef([]);

  const [connected, setConnected] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [grid, setGrid] = useState(emptyGrid);
  const [mistakes, setMistakes] = useState(0);
  const [gameError, setGameError] = useState("");
  const [lastOpponentMove, setLastOpponentMove] = useState(null);

  const subscribersRef = useRef(new Map());

  const updateCell = useCallback((row, col, cell) =>
    setGrid((g) =>
      g.map((cells, r) => (r === row ? cells.map((c, i) => (i === col ? cell : c)) : cells)),
    ), []);
    
  const send = useCallback((type, data = {}) => {
    const ws = socketRef.current;
    if (ws?.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify({ type, ...data }));
    return true;
  }, []);

  const authenticate = useCallback(async () => {
    try {
      await authApi.getSession();
    } catch (error) {
      if (error.status !== 401 && error.status !== 403)
        console.error("Could not load the WebSocket session", error);
      return false;
    }
    return true;
  }, []);

  useEffect(() => {
    if (
      !sessionActive ||
      grid.length !== SIZE ||
      grid.some((row) =>
        row.some((cell) => cell.status !== "given" && cell.result !== "correct"),
      )
    ) return;

    historyRef.current = [];
    setCanUndo(false);
    setGameCompleted(true);
  }, [grid, sessionActive]);

  const subscribe = useCallback((type, callback) => {
    const callbacks = subscribersRef.current.get(type) ?? new Set();
    callbacks.add(callback);
    subscribersRef.current.set(type, callbacks);

    return () => {
      callbacks.delete(callback);
      if (callbacks.size === 0) {
        subscribersRef.current.delete(type);
      }
    };
  }, []);

  useEffect(() => {
    let stopped = false;
    let timer;

    const connect = () => {
      const proto = location.protocol === "https:" ? "wss:" : "ws:";
      const ws = new WebSocket(`${proto}//${location.host}/ws`);
      socketRef.current = ws;

      ws.onopen = () => {
        setConnected(true);
        authenticate();
      };
      ws.onmessage = (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        if (msg.type === "game.result" && msg.gameId === gameIdRef.current) {
          const row = Number(msg.row);
          const col = Number(msg.col);
          const value = Number(msg.value);
          updateCell(row, col, value === 0
            ? { value: "", status: "empty", result: "" }
            : {
                value,
                status: msg.correct ? "correct" : "error",
                result: msg.correct ? "correct" : "error",
              });
          setMistakes(Number(msg.mistakes));
          if (msg.playerId || msg.opponentMove) {
            setLastOpponentMove({
              playerId: msg.playerId ?? null,
              row,
              col,
              value: msg.value,
              correct: Boolean(msg.correct),
            });
          }
        }
        subscribersRef.current.get(msg.type)?.forEach((callback) => callback(msg));
      };

      ws.onclose = () => {
        setConnected(false);
        if (!stopped) timer = setTimeout(connect, 2000);
      };
    };

    connect();
    return () => {
      stopped = true;
      clearTimeout(timer);
      socketRef.current?.close();
    };
  }, [authenticate]);

  const startGame = useCallback((id, initialGrid, { transport = "websocket", playerId = null } = {}) => {
    if (!id) return false;
    gameIdRef.current = id;
    gameTransportRef.current = transport;
    localPlayerIdRef.current = playerId;
    initialGridRef.current = initialGrid ?? emptyGrid();
    historyRef.current = [];
    moveInFlightRef.current = false;
    setCanUndo(false);
    setGameCompleted(false);
    setGameError("");
    setGrid(initialGridRef.current);
    setMistakes(0);
    setSessionActive(true);
    return true;
  }, []);

  const endSession = useCallback(() => {
    if (gameTransportRef.current === "websocket" && gameIdRef.current)
      send("game.leave", { gameId: gameIdRef.current });
    gameIdRef.current = null;
    gameTransportRef.current = "websocket";
    localPlayerIdRef.current = null;
    historyRef.current = [];
    moveInFlightRef.current = false;
    setCanUndo(false);
    setGameCompleted(false);
    setGameError("");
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
    if (moveInFlightRef.current) return false;
    setGameError("");

    if (gameTransportRef.current === "rest") {
      moveInFlightRef.current = true;
      updateCell(row, col, {
        value: value || "",
        status: "pending",
        result: "",
      });
      try {
        const result = await apiRequest(`/api/games/${id}/checkcell`, {
          method: "POST",
          body: JSON.stringify({
            row,
            column: col,
            val: value,
            playerId: localPlayerIdRef.current,
          }),
        });
        historyRef.current.push({ row, col, cell });
        setCanUndo(true);
        updateCell(row, col, value === 0
          ? { value: "", status: "empty", result: "" }
          : {
              value,
              status: result.valid ? "correct" : "error",
              result: result.valid ? "correct" : "error",
            });
        setMistakes(Number(result.mistakes ?? 0));
        if (result.finished) setGameCompleted(true);
        return true;
      } catch (error) {
        return false;
      } finally {
        moveInFlightRef.current = false;
      }
    }

    if (!send("game.move", { gameId: id, row, col, value })) return false;
    historyRef.current.push({ row, col, cell });
    setCanUndo(true);
    updateCell(row, col, value
      ? { value, status: "pending", result: "" }
      : { value: "", status: "empty", result: "" });
    return true;
  }, [grid, send, updateCell]);

  const undoMove = useCallback(async () => {
    const id = gameIdRef.current;
    const prev = historyRef.current.pop();
    if (!id || !prev) return false;

    const value = prev.cell.status === "correct" ? Number(prev.cell.value) : 0;
    if (gameTransportRef.current === "rest") {
      if (moveInFlightRef.current) {
        historyRef.current.push(prev);
        return false;
      }
      moveInFlightRef.current = true;
      setGameError("");
      try {
        const result = await apiRequest(`/api/games/${id}/checkcell`, {
          method: "POST",
          body: JSON.stringify({
            row: prev.row,
            column: prev.col,
            val: value,
            playerId: localPlayerIdRef.current,
          }),
        });
        updateCell(prev.row, prev.col, prev.cell);
        setMistakes(Number(result.mistakes ?? 0));
        setCanUndo(historyRef.current.length > 0);
        return true;
      } catch (error) {
        return false;
      } finally {
        moveInFlightRef.current = false;
      }
    }

    if (!send("game.move", { gameId: id, row: prev.row, col: prev.col, value })) {
      historyRef.current.push(prev);
      return false;
    }
    updateCell(prev.row, prev.col, prev.cell);
    setCanUndo(historyRef.current.length > 0);
    return true;
  }, [send, updateCell]);

  const resetGame = useCallback((initialGrid) => {
    if (initialGrid) initialGridRef.current = initialGrid;
    historyRef.current = [];
    setCanUndo(false);
    setGameCompleted(false);
    setMistakes(0);
    setGrid(initialGridRef.current);
  }, []);

  const clearGame = useCallback(() => {
    gameIdRef.current = null;
    gameTransportRef.current = "websocket";
    localPlayerIdRef.current = null;
    historyRef.current = [];
    moveInFlightRef.current = false;
    setCanUndo(false);
    setGameCompleted(false);
    setMistakes(0);
    setGameError("");
    setSessionActive(false);
    setGrid(emptyGrid());
  }, []);


  const value = {
    send, authenticate, subscribe, connected, sessionActive, gameCompleted, canUndo, grid, mistakes, gameError, lastOpponentMove,
    startGame, endSession, sendMove, undoMove, resetGame, clearGame,
  };

  return <SocketContext.Provider value={value}> {children} </SocketContext.Provider>;
}

export function useGameSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useGameSocket must be used inside a GameSocketProvider");
  return ctx;
}
