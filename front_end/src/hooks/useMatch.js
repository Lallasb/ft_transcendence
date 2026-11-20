import { useCallback, useState } from "react";

export default function useMatch({ onStart }) {
  const [match, setM] = useState(null);

  const start = useCallback(() => {
    setM({
      id: "local-match",
      phase: "found",
      mode: null,
    });
  }, []);

  const play = useCallback((mode) => {
    if (!match) return;
    onStart();
    setM((current) => ({
      ...current,
      phase: "live",
      mode,
    }));
  }, [match, onStart]);

  const leave = useCallback(() => setM(null), []);

  return { match, start, play, leave };
}
