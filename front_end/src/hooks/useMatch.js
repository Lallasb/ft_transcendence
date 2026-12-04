import { useCallback, useEffect, useRef, useState } from "react";
import { useGameSocket } from "../websocket/GameSocketContext.jsx";

const MATCH_MODES = ["solo", "duo", "trio"];

const toInitialGrid = (grid) => {
  return grid.map((row) =>
    row.map((value) =>
      value
        ? { value, status: "given", result: "correct" }
        : { value: "", status: "empty", result: "" },
    ),
  );
};

export default function useMatch({ onStart, onFinish, level, userId, userName } = {}) {
  const { send, subscribe, startGame, endSession } = useGameSocket();
  const [match, setMatch] = useState(null);
  const [winners, setWinners] = useState([]);
  const matchRef = useRef(null);
  const initialProgressRef = useRef(0);

  const updateMatch = useCallback((next) => {
    matchRef.current = next;
    setMatch(next);
  }, []);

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
      if (
        !Array.isArray(puzzle) ||
        puzzle.length !== 9 ||
        puzzle.some((row) => !Array.isArray(row) || row.length !== 9)
      ) {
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
      updateMatch({
        ...current,
        id: gameId,
        phase: "live",
        mode: message.mode ?? current.mode,
        players,
      });
      if (!startGame(gameId, toInitialGrid(puzzle))) {
        updateMatch({
          ...current,
          phase: "error",
          error: "Could not start the match.",
        });
        return;
      }
      onStart?.();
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
      if (current?.phase !== "live" || message.gameId !== current.id) return;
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
  }, [onStart, onFinish, subscribe, startGame, endSession, updateMatch, userId, userName]);

  const start = useCallback(() => {
    const current = matchRef.current;
    if (["choosing", "searching", "live"].includes(current?.phase)) return;
    updateMatch({ phase: "choosing", id: null });
  }, [updateMatch]);

  const play = useCallback(
    (mode) => {
      const current = matchRef.current;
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
    [send, updateMatch, level],
  );

  const leave = useCallback(() => {
    const current = matchRef.current;
    if (current?.phase === "searching" || current?.phase === "error") {
      send("QUEUE_LEAVE");
    } else if (current?.phase === "live") {
      endSession();
    }
    updateMatch(null);
  }, [send, endSession, updateMatch]);

  return { match, winners, start, play, leave };
}
