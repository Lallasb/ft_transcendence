import { useCallback, useEffect, useState } from "react";
import { useGameSocket } from "../websocket/GameSocketContext.jsx";

export default function useMatch({ onStart, onFinish } = {}) {
  const { send, subscribe, startGame, endSession } = useGameSocket();
  const [match, setMatch] = useState(null);
  const [winners, setWinners] = useState([]);

  useEffect(() => {
    const offFound = subscribe("match.found", (message) => {
      setMatch({
        id: message.matchId,
        phase: "found",
        mode: null,
        opponent: message.opponent ?? null,
      });
    });

    const offStarted = subscribe("match.started", (message) => {
      setMatch((current) => {
        if (!current || (message.matchId && message.matchId !== current.id)) {
          return current;
        }
        return {
          ...current,
          id: message.matchId ?? current.id,
          phase: "live",
          mode: message.mode ?? current.mode,
        };
      });
      startGame(
        message.gameId ?? message.matchId,
        message.initialGrid,
      );
      onStart?.();
    });

    const offFinished = subscribe("match.finished", (message) => {
      const winner = message.user ?? null;
      const winnerName =  typeof winner === "string" ? winner : "Unknown winner";

      setWinners((current) =>
        [{ name: winnerName, matchId: message.matchId ?? null }, ...current].slice(0, 10),
      );
      endSession();
      onFinish?.(message);
      setMatch((current) =>
        current
          ? {
              ...current,
              id: message.matchId ?? current.id,
              phase: "done",
              result: message,
            }
          : current,
      );
    });

    const offLeft = subscribe("match.left", (message) => {
      endSession();
      setMatch((current) =>
        !current || (message.matchId && message.matchId !== current.id)
          ? current
          : null,
      );
    });

    return () => {
      offFound();
      offStarted();
      offFinished();
      offLeft();
    };
  }, [onStart, onFinish, subscribe, startGame, endSession]);

  const start = useCallback(() => {
    setMatch((current) => (current ? current : { phase: "searching", id: null }));
    send("match.search");
  }, [send]);

  const play = useCallback(
    (mode) => {
      if (!match?.id) return;
      send("match.start", { matchId: match.id, mode });
    },
    [match?.id, send],
  );

  const leave = useCallback(() => {
    if (match?.id) {
      send("match.leave", { matchId: match.id });
    }
    endSession();
    setMatch(null);
  }, [match?.id, send, endSession]);

  return { match, winners, start, play, leave };
}
