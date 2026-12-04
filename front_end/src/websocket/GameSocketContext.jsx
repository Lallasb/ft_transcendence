import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { authApi } from "../api/authApi.js";

const SIZE = 9;
const SocketContext = createContext(null);

const emptyGrid = () =>
  Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => ({ value: "", status: "empty" })),
  );

export function GameSocketProvider({ children }) {

  const socketRef = useRef(null);
  const gameIdRef = useRef(null);
  const initialGridRef = useRef(emptyGrid());
  const historyRef = useRef([]);

  const [connected, setConnected] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [canUndo, setCanUndo] = useState(false);
  const [grid, setGrid] = useState(emptyGrid);
  const [mistakes, setMistakes] = useState(0);
  const [lastOpponentMove, setLastOpponentMove] = useState(null);

  const subscribersRef = useRef(new Map());

  const updateCell = (row, col, cell) =>
    setGrid((g) =>
      g.map((cells, r) => (r === row ? cells.map((c, i) => (i === col ? cell : c)) : cells)),
    );

  useEffect(() => {
    if (
      !sessionActive ||
      grid.length !== SIZE ||
      grid.some((row) =>
        row.some((cell) => cell.status !== "given" && cell.result !== "correct"),
      )
    ) return;

    const id = gameIdRef.current;
    if (id) send("game.completed", { gameId: id });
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
        const authenticate = async () => {
          let session;
          try {
            session = await authApi.getSession();
          } catch (error) {
            if (error.status !== 401 && error.status !== 403) {
              console.error("Could not load the WebSocket session", error);
              return;
            }
            try {
              session = await authApi.getGuestSession();
            } catch (guestError) {
              console.error("Could not create a guest session", guestError);
              return;
            }
          }

          const token = session?.accessToken ?? session?.token;
          if (!token) {
            console.error("The REST session response did not include a WebSocket token");
            return;
          }
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: "AUTH", token }));
          }
        };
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
            updateCell(row, col, {
              value: msg.value,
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
  }, []);

  const send = (type, data = {}) => {
    const ws = socketRef.current;
    if (ws?.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify({ type, ...data }));
    return true;
  };


  const startGame = (id, initialGrid) => {
    if (!id) return false;
    gameIdRef.current = id;
    initialGridRef.current = initialGrid ?? emptyGrid();
    // that  just a snapshot  of  the last  grid  that we made
    historyRef.current = [];
    //we can undo  button 
    setCanUndo(false);
    setGameCompleted(false);
    setGrid(initialGridRef.current);
    setMistakes(0);
    setSessionActive(true);
    return true;
  };

  const endSession = () => {
    send("game.leave", { gameId: gameIdRef.current });
    gameIdRef.current = null;
    historyRef.current = [];
    setCanUndo(false);
    setGameCompleted(false);
    setGrid(emptyGrid());
    setMistakes(0);
    setSessionActive(false);
  };

  const sendMove = (row, col, raw) => {
    const id = gameIdRef.current;
    const cell = grid[row]?.[col];
    if (!id || !cell || cell.status === "correct" || cell.status === "given") return false;

    const value = raw === "" ? 0 : Number(raw);
    if (value === 0 && !cell.value) return false;
    if (!send("game.move", { gameId: id, row, col, value })) return false;

    historyRef.current.push({ row, col, cell });
    setCanUndo(true);
    // her  we set the value  and  wait  for the game result  that we gonna catch from the onmessage its  technonolologya
    updateCell(row, col, value ? { value, status: "pending", result: "" } : { value: "", status: "empty" ,result : ""});
    return true;
  };

  const undoMove = () => {
    const id = gameIdRef.current;
    const prev = historyRef.current.pop();
    if (!id || !prev) return false;

    setCanUndo(historyRef.current.length > 0);
    updateCell(prev.row, prev.col, prev.cell);
    return send("game.move", { gameId: id, row: prev.row, col: prev.col, value: prev.cell.value || 0 });
  };

  const resetGame = (initialGrid) => {
    if (initialGrid) initialGridRef.current = initialGrid;
    historyRef.current = [];
    setCanUndo(false);
    setGameCompleted(false);
    setMistakes(0);
    setGrid(initialGridRef.current);
  };

  const clearGame = () => {
    gameIdRef.current = null;
    historyRef.current = [];
    setCanUndo(false);
    setGameCompleted(false);
    setMistakes(0);
    setSessionActive(false);
    setGrid(emptyGrid());
  };


  const value = {
    send, subscribe, connected, sessionActive, gameCompleted, canUndo, grid, mistakes, lastOpponentMove,
    startGame, endSession, sendMove, undoMove, resetGame, clearGame,
  };

  return <SocketContext.Provider value={value}> {children} </SocketContext.Provider>;
}

export function useGameSocket() {
  const ctx = useContext(SocketContext);
  if (!ctx) throw new Error("useGameSocket must be used inside a GameSocketProvider");
  return ctx;
}
