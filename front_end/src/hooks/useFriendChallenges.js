import { useCallback, useState } from "react";

export default function useFriendChallenges() {
  const [challenges, setChallenges] = useState([]);

  const invite = useCallback(async (friend) => {
    setChallenges((current) => [
      ...current.filter((challenge) => challenge.id !== friend.id),
      { id: friend.id, name: friend.name, p: 0 },
    ]);
  }, []);

  return { challenges, invite };
}
