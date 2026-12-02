import { useCallback, useEffect, useRef, useState } from "react";

const RESPONSE_DELAY_MS = 1800;

const isInGame = (friend) => {
  const status = String(friend.status ?? "").toLowerCase().replace(/_/g, "-");
  return (
    friend.inGame === true ||
    friend.in_game === true ||
    friend.playing === true ||
    ["in-game", "playing"].includes(status)
  );
};

export default function useFriendChallenges({ onStart } = {}) {
  const [challenge, setChallenge] = useState(null);
  const [notice, setNotice] = useState("");
  const responseTimer = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(responseTimer.current);
    },
    [],
  );

  const invite = useCallback(
    (friend, setLevel) => {
      if (challenge) {
        setNotice("challengeActive");
        return false;
      }
      if (isInGame(friend)) {
        setNotice("friendInGame");
        return false;
      }
      if (!friend.on) {
        setNotice("friendOffline");
        return false;
      }

      setNotice("");
      setChallenge({ friend, phase: "waiting", setLevel });
      responseTimer.current = window.setTimeout(() => {
        setChallenge((current) =>
          current?.phase === "waiting"
            ? { ...current, phase: "accepted" }
            : current,
        );
      }, RESPONSE_DELAY_MS);
      return true;
    },
    [challenge],
  );

  const chooseLevel = useCallback(
    async (difficulty) => {
      if (challenge?.phase !== "accepted") return;
      challenge.setLevel?.(difficulty);
      setChallenge((current) => ({ ...current, phase: "starting", difficulty }));
      try {
        await onStart?.(difficulty, challenge.friend);
        setChallenge((current) =>
          current?.phase === "starting"
            ? { ...current, phase: "started", difficulty }
            : current,
        );
      } catch (error) {
        setNotice(error.message || "challengeStartFailed");
        setChallenge(null);
      }
    },
    [challenge, onStart],
  );

  const cancel = useCallback(() => {
    window.clearTimeout(responseTimer.current);
    setChallenge(null);
  }, []);

  const dismissNotice = useCallback(() => setNotice(""), []);

  return { challenge, invite, chooseLevel, cancel, notice, dismissNotice };
}
