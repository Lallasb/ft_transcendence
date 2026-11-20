import { useCallback, useEffect, useState } from "react";

const TIME_LIMIT_SECONDS = 25 * 60;

// Timer for the current game. It can be paused and restarted at any time.
export default function useTimer(startAt = 0) {
  const [seconds, setSeconds] = useState(startAt);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const reset = useCallback(() => {
    setSeconds(0);
    setPaused(false);
  }, []);

  const hitLimit = seconds > TIME_LIMIT_SECONDS;

  return { seconds, paused, setPaused, reset, hitLimit };
}
