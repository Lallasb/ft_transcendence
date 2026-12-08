import { useCallback, useEffect, useState } from "react";

export default function useTimer(startAt = 0, initiallyPaused = true) {
  const [seconds, setSeconds] = useState(startAt);
  const [paused, setPaused] = useState(initiallyPaused);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const reset = useCallback(() => {
    setSeconds(0);
    setPaused(false);
  }, []);

  const restore = useCallback((elapsedSeconds) => {
    setSeconds(Math.max(0, Math.floor(elapsedSeconds) || 0));
    setPaused(false);
  }, []);

  const resetAndPause = useCallback(() => {
    setSeconds(0);
    setPaused(true);
  }, []);

  return { seconds, paused, reset, restore, resetAndPause };
}
