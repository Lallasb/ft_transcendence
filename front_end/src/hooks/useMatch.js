import { useCallback, useState } from "react";

export default function useMatch({ onStart }) {
  const [match, setM] = useState(null);

  const start = useCallback(() => {
    setM({
      id: "local-match",
      phase: "found",
      opp: "jilali",
      mode: null,
      channel: {
        id: "local-match-players",
        joined: 2,
        capacity: 5,
      },
      players: [
        { name: "You", moves: 0, color: "accent" },
        { name: "jilali", moves: 0, color: "rose" },
      ],
      feed: [],
      oppSet: [],
      last: -1,
    });
  }, []);

  const play = useCallback((mode) => {
    if (!match) return;
    onStart();
    setM((current) => ({
      ...current,
      phase: "live",
      mode,
      channel: current.channel,
    }));
  }, [match, onStart]);

  const leave = useCallback(() => setM(null), []);

  return { match, start, play, leave };
}
