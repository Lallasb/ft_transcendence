import { useCallback, useEffect, useRef, useState } from "react";
import { isMissingSession } from "../../utils/sessionError.js";

const MATCH_MODES = ["solo", "duo", "trio"];
const READY_SESSION_STATUSES = ["none", "restored", "missing"];
const ACTIVE_MATCH_PHASES = ["choosing", "searching", "live"];

const sessionJoinedKey = (userId) => `game-session.joined:${String(userId)}`;
const hasJoinedSession = (userId) => {
  try {
    return localStorage.getItem(sessionJoinedKey(userId)) === "true";
  } catch {
    return false;
  }
};
const setJoinedSession = (userId, joined) => {
  try {
    if (joined) localStorage.setItem(sessionJoinedKey(userId), "true");
    else localStorage.removeItem(sessionJoinedKey(userId));
  } catch {
  }
};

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

export default function useMatch({gameSocket,onStart,onFinish,onRestore,
  onSessionRestoreError,
  authResolved,
  level,
  userId,
  userName,
}) {
  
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
  const markSessionJoined = useCallback(() => {
    if (userId != null) setJoinedSession(userId, true);
  }, [userId]);
  const clearSessionJoined = useCallback(() => {
    if (userId != null) setJoinedSession(userId, false);
  }, [userId]);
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

    let settled = false;
    const handleNoSession = () => {
      settled = true;
      restoringRef.current = false;
      setJoinedSession(userId, false);
      const hadActiveSession = hasResumedRef.current &&
        gameSocketRef.current.sessionActive;
      hasResumedRef.current = true;
      if (hadActiveSession) {
        gameSocketRef.current.clearGame();
        updateMatch(null);
        setSessionStatus("missing");
      } else {
        updateMatch(null);
        setSessionStatus("none");
      }
    };

    const offNotFound = subscribe("game.not_found", () => {
      if (!active || settled) return;
      handleNoSession();
    });


    request(
      "game.resume",
      {},
      { responseType: "game.session", errorType: "game.error" },
    ).then((session) => {
      if (!active || settled) return;
      if (!session || session.kind === "none") {
        handleNoSession();
        return;
      }

      const sessionLevel = session.level ?? "Medium";
      const seconds = Math.max(0, Math.floor(Number(session.elapsedSeconds ?? session.seconds) || 0));
      if (session.kind === "solo") {
 
        if (!gameSocketRef.current.restoreGame(session)) {
          throw new Error("Could not restore the solo game.");
        }
        updateMatch({
          phase: "live",
          id: session.gameId,
          mode: "solo",
          players: [],
          level: sessionLevel,
        });
        callbacksRef.current.onRestore?.({ seconds, level: sessionLevel });
        setSessionStatus("restored");
        setJoinedSession(userId, true);
        hasResumedRef.current = true;
        return;
      }

      const initialGrid = toInitialGrid(session.initialGrid);
      const currentGrid = toCurrentGrid(initialGrid, session.grid);
 
      const initialProgress = Number(session.initialProgress) || 0;
      const players = Array.isArray(session.players)
        ? session.players.filter((player) => player && player.id != null).map((player) => ({
            ...player,
            id: String(player.id),
             name: player.name ?? "Player",
            progress: initialProgress + Number(player.progress || 0 ),
          }))
        : [];

      initialGridRef.current = initialGrid;
      initialProgressRef.current = session.grid.flat().filter(Number).length - session.initialGrid.flat().filter(Number).length;
      updateMatch({
        phase: "live",
        id: session.gameId,
        mode: MATCH_MODES.includes(session.mode) ? session.mode : "duo",
        players: [{ id: String(userId), name: userName ?? "Player", progress: initialProgressRef.current }, ...players],
        total: 81 - session.initialGrid.flat().filter(Number).length,   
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
      setJoinedSession(userId, true);
      hasResumedRef.current = true;
    }).catch((error) => {
      if (!active || settled) return;
      if (isMissingSession(error)) {
        handleNoSession();
        return;
      }
      // Only real failures (timeout, socket closed, server error) land here.
      setSessionStatus("error");
      callbacksRef.current.onSessionRestoreError?.(error);
    }).finally(() => {
      offNotFound();
      if (active) restoringRef.current = false;
    });

    return () => {
      active = false;
      offNotFound();
      restoringRef.current = false;
    };
  }, [connected, authResolved, ready, userId, request, subscribe, updateMatch, resumeAttempt]);

  useEffect(() => {
    const offReady = subscribe("MATCH_READY", (message) => {
      const current = matchRef.current;
      if (current?.phase !== "searching") return;

      const gameId = message.gameId ?? message.matchId;

      const puzzle = message.grid ?? message.initialGrid;
      const initialProgress = 0;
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
        players: [{ id: String(userId), name: userName ?? "Player", progress: 0 }, ...players],
        total: 81 - puzzle.flat().filter(Number).length,
      });
      if (!startGame(gameId, initialGrid)) {
        updateMatch({
          ...current,
          phase: "error",
          error: "Could not start the match.",
        });
        return;
      }
      markSessionJoined();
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
      const matchId = message.gameId;
      setWinners((items) =>
        [{ name: winner ?? "Unknown winner", matchId }, ...items].slice(0, 10),
      );
      endSession();
      clearSessionJoined();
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


    const offCancelled = subscribe("MATCH_CANCELLED", (message) => {
      const current = matchRef.current;
      if (
        current?.phase !== "live" ||
        message.gameId !== current.id
      ) return;
      endSession();
      clearSessionJoined();
      updateMatch({
        ...current,
        phase: "error",
        error: "The other player left the match.",
      });
    });

    const updatePlayerProgress = (message) => {
      const current = matchRef.current;
      if (current?.phase !== "live" || message.gameId !== current.id)
         return;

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
      offCancelled();
      offResult();
      offOpponentMove();
    };
  }, [onStart, onFinish, subscribe, startGame, endSession, updateMatch, level, userId, userName, markSessionJoined, clearSessionJoined]);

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
    clearSessionJoined();
    updateMatch(null);
  }, [send, endSession, updateMatch, clearSessionJoined]);

  return {
    match,
    winners,
    sessionStatus,
    start,
    play,
    leave,
    retrySession,
    markSessionJoined,
    clearSessionJoined,
  };
}
