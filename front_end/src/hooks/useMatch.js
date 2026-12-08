import { useCallback, useEffect, useRef, useState } from "react";

const MATCH_MODES = ["solo", "duo", "trio"];
const READY_SESSION_STATUSES = ["none", "restored", "missing"];
const ACTIVE_MATCH_PHASES = ["choosing", "searching", "live"];

const toInitialGrid = (grid) =>
  grid.map((row) =>
    row.map((value) =>
      Number(value)
        ? { value: Number(value), status: "given", result: "correct" }
        : { value: "", status: "empty", result: "" },
    ),
  );

// Server board (0 = empty) + the original puzzle -> cells the Board can draw.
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

const isBoard = (board) =>
  Array.isArray(board) && board.length === 9 &&
  board.every((row) =>
    Array.isArray(row) &&
    row.length === 9 &&
    row.every((value) => Number.isInteger(value) && value >= 0 && value <= 9),
  );

export default function useMatch({
  gameSocket,
  onStart,
  onFinish,
  onRestore,
  onSessionRestoreError,
  authResolved,
  level,
  userId,
  userName,
} = {}) {
  const {
    send,
    request,
    subscribe,
    startGame,
    restoreGame,
    restoreMatch,
    endSession,
    clearGame,
    connected,
    ready,
  } = gameSocket;
  const [match, setMatch] = useState(null);
  const [winners, setWinners] = useState([]);
  const [sessionStatus, setSessionStatus] = useState("waiting");
  const [resumeAttempt, setResumeAttempt] = useState(0);
  const matchRef = useRef(null);
  const initialProgressRef = useRef(0);
  const initialGridRef = useRef(null);
  const hasResumedRef = useRef(false);
  const restoringRef = useRef(false);
  const gameSocketRef = useRef(gameSocket);
  const callbacksRef = useRef({});
  gameSocketRef.current = gameSocket;
  callbacksRef.current = { onRestore, onSessionRestoreError };

  const updateMatch = useCallback((next) => {
    matchRef.current = next;
    setMatch(next);
  }, []);

  useEffect(() => {
    if (!authResolved) return;
    if (userId == null) {
      restoringRef.current = false;
      hasResumedRef.current = false;
      updateMatch(null);
      setSessionStatus("none");
      return;
    }
    if (!connected || !ready) {
      setSessionStatus("waiting");
      return;
    }
    if (restoringRef.current) return;
    let active = true;
    restoringRef.current = true;
    setSessionStatus("restoring");

    request(
      "game.resume",
      {},
      { responseType: "game.session", errorType: "game.error" },
    ).then((session) => {
      if (!active) return;
      if (session.kind === "none") {
        const hadActiveSession = hasResumedRef.current &&
          gameSocketRef.current.sessionActive;
        hasResumedRef.current = true;
        if (hadActiveSession) {
          gameSocketRef.current.clearGame();
          updateMatch(null);
          setSessionStatus("missing");
        } else {
          setSessionStatus("none");
        }
        return;
      }

      if (
        typeof session.gameId !== "string" ||
        !session.gameId ||
        !isBoard(session.initialGrid) ||
        !isBoard(session.grid)
      ) {
        throw new Error("The server returned an invalid game session.");
      }

      const sessionLevel = session.level ?? "Medium";
      const seconds = Math.max(0, Math.floor(Number(session.elapsedSeconds ?? session.seconds) || 0));
      if (session.kind === "solo") {
        if (!Number.isInteger(session.mistakes) || session.mistakes < 0) {
          throw new Error("The server returned an invalid solo game session.");
        }
        if (!gameSocketRef.current.restoreGame(session)) {
          throw new Error("Could not restore the solo game.");
        }
        updateMatch(null);
        callbacksRef.current.onRestore?.({ seconds, level: sessionLevel });
        setSessionStatus("restored");
        hasResumedRef.current = true;
        return;
      }

      if (session.kind !== "match") {
        throw new Error("The server returned an unsupported game session.");
      }

      const initialGrid = toInitialGrid(session.initialGrid);
      const currentGrid = toCurrentGrid(initialGrid, session.grid);
      if (!Number.isInteger(session.mistakes) || session.mistakes < 0) {
        throw new Error("The server returned an invalid match session.");
      }
      const initialProgress = Number(session.initialProgress) || 0;
      const players = Array.isArray(session.players)
        ? session.players.filter((player) => player && player.id != null).map((player) => ({
            ...player,
            id: String(player.id),
            progress: Number(player.progress ?? initialProgress),
          }))
        : [];
      initialGridRef.current = initialGrid;
      initialProgressRef.current = initialProgress;
      updateMatch({
        phase: "live",
        id: session.gameId,
        mode: MATCH_MODES.includes(session.mode) ? session.mode : "duo",
        players,
        level: sessionLevel,
      });
      gameSocketRef.current.restoreMatch({
        gameId: session.gameId,
        initialGrid,
        grid: currentGrid,
        mistakes: session.mistakes,
      });
      callbacksRef.current.onRestore?.({
        grid: currentGrid,
        initialGrid,
        seconds,
        level: sessionLevel,
      });
      setSessionStatus("restored");
      hasResumedRef.current = true;
    }).catch((error) => {
      if (!active) return;
      setSessionStatus("error");
      callbacksRef.current.onSessionRestoreError?.(error);
    }).finally(() => {
      if (active) restoringRef.current = false;
    });

    return () => {
      active = false;
      restoringRef.current = false;
    };
  }, [connected, authResolved, ready, userId, request, updateMatch, resumeAttempt]);

  useEffect(() => {
    const offReady = subscribe("MATCH_READY", (message) => {
      const current = matchRef.current;
      if (current?.phase !== "searching") return;

      const gameId = message.gameId ?? message.matchId;
      if (!gameId) {
        updateMatch({
          ...current,
          phase: "error",
          error: "The server returned a match without a game ID.",
        });
        return;
      }

      const puzzle = message.grid ?? message.initialGrid;
      if (!isBoard(puzzle)) {
        updateMatch({
          ...current,
          phase: "error",
          error: "The server returned an invalid puzzle.",
        });
        return;
      }

      const initialProgress = Number(message.initialProgress) || 0;
      const players = Array.isArray(message.players)
        ? message.players.map((player) => ({
            ...player,
            id: String(player.id),
            progress: Number(player.progress ?? initialProgress),
          }))
        : [];
      initialProgressRef.current = initialProgress;
      const initialGrid = toInitialGrid(puzzle);
      initialGridRef.current = initialGrid;
      const matchLevel = message.level ?? current.level ?? level;
      updateMatch({
        ...current,
        id: gameId,
        phase: "live",
        mode: message.mode ?? current.mode,
        level: matchLevel,
        players,
      });
      if (!startGame(gameId, initialGrid)) {
        updateMatch({
          ...current,
          phase: "error",
          error: "Could not start the match.",
        });
        return;
      }
      onStart?.({ ...message, level: matchLevel });
    });

    const offFinished = subscribe("MATCH_FINISHED", (message) => {
      const current = matchRef.current;
      if (!current || (message.gameId && message.gameId !== current.id)) return;

      const winnerId = message.winnerId;
      const winner =
        current.players?.find(
          (player) => String(player.id) === String(winnerId),
        )?.name ?? winnerId ?? null;
      const matchId = message.gameId ;
      setWinners((items) =>
        [{ name: winner ?? "Unknown winner", matchId }, ...items].slice(0, 10),
      );
      endSession();
      onFinish?.({ ...message, matchId, user: winner });
      updateMatch({
        ...current,
        id: matchId,
        phase: "done",
      });
    });

    const offQueueLeft = subscribe("QUEUE_LEFT", () => {
      if (["searching", "error"].includes(matchRef.current?.phase)) {
        updateMatch(null);
      }
    });

    const offError = subscribe("ERROR", (message) => {
      const current = matchRef.current;
      if (!current) return;
      updateMatch({
        ...current,
        phase: "error",
        error: message.message || "Matchmaking request failed.",
      });
    });

    const offAlreadyQueued = subscribe("ALREADY_QUEUED", () => {
      const current = matchRef.current;
      if (!current) return;
      updateMatch({
        ...current,
        phase: "error",
        error: "You are already in the matchmaking queue.",
      });
    });

    const offCancelled = subscribe("MATCH_CANCELLED", (message) => {
      const current = matchRef.current;
      if (
        current?.phase !== "live" ||
        message.gameId !== current.id
      ) return;
      endSession();
      updateMatch({
        ...current,
        phase: "error",
        error: "The other player left the match.",
      });
    });

    const updatePlayerProgress = (message) => {
      const current = matchRef.current;
      if (
        current?.phase !== "live" ||
        (message.gameId && message.gameId !== current.id)
      ) return;

      const playerId = message.playerId ?? message.userId ?? message.id;
      if (playerId == null) return;
      if (!message.correct) return;

      const id = String(playerId);
      const name = message.name ;
      const players = current.players ?? [];
      const playerExists = players.some((player) => player.id === id);
      const currentProgress = Number(
        players.find((player) => player.id === id)?.progress ??
        initialProgressRef.current,
      );
      const progress = currentProgress + 1;

      updateMatch({
        ...current,
        players: playerExists
          ? players.map((player) =>
              player.id === id
                ? { ...player, name: name ?? player.name, progress }
                : player,
            )
          : [...players, { id, name: name ?? "Player", progress }],
      });
    };

    const offResult = subscribe("game.result", (message) => {
      const current = matchRef.current;
      if (!current || (message.gameId && message.gameId !== current.id)) return;
      updatePlayerProgress({
        ...message,
        playerId: message.playerId ?? userId,
        name: message.name ?? userName,
      });
    });

    const offOpponentMove = subscribe("game.opponent.move", (message) => {
      updatePlayerProgress(message);
    });

    return () => {
      offReady();
      offFinished();
      offQueueLeft();
      offError();
      offAlreadyQueued();
      offCancelled();
      offResult();
      offOpponentMove();
    };
  }, [onStart, onFinish, subscribe, startGame, endSession, updateMatch, level, userId, userName]);

  const start = useCallback(() => {
    const current = matchRef.current;
    if (!READY_SESSION_STATUSES.includes(sessionStatus)) return;
    if (ACTIVE_MATCH_PHASES.includes(current?.phase)) return;
    updateMatch({ phase: "choosing", id: null });
  }, [sessionStatus, updateMatch]);

  const play = useCallback(
    (mode) => {
      const current = matchRef.current;
      if (!READY_SESSION_STATUSES.includes(sessionStatus)) return;
      if (current?.phase !== "choosing" || !MATCH_MODES.includes(mode)) return;

      if (!send("QUEUE_JOIN", { mode, level })) {
        updateMatch({
          ...current,
          phase: "error",
          error: "The matchmaking server is not connected.",
        });
        return;
      }
      updateMatch({ ...current, phase: "searching", mode });
    },
    [send, updateMatch, level, sessionStatus],
  );

  const retrySession = useCallback(() => {
    if (!authResolved) return;
    setResumeAttempt((attempt) => attempt + 1);
  }, [authResolved]);

  const leave = useCallback(({ deferGameLeave = false } = {}) => {
    const current = matchRef.current;
    if (current?.phase === "searching" || current?.phase === "error") {
      send("QUEUE_LEAVE");
    } else if (current?.phase === "live") {
      if (!deferGameLeave) endSession();
    }
    updateMatch(null);
  }, [send, endSession, updateMatch]);

  return {
    match,
    winners,
    sessionStatus,
    start,
    play,
    leave,
    retrySession,
  };
}
