import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi.js";

export default function useLeaderboard(user) {
  const [players, setPlayers] = useState([]);
  const [standing, setStanding] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setPlayers([]);
    setStanding(null);
    setLoading(true);
    setError(null);

    leaderboardApi.getPlayers(37)
      .then((leaderboard) => {
        if (cancelled) return;
        const items = Array.isArray(leaderboard) ? leaderboard : null;
        if (!items) {
          throw new Error("Leaderboard response was not a list of players.");
        }
        setPlayers(items);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    if (user) {
      leaderboardApi.getStanding()
        .then((currentStanding) => {
          if (!cancelled) setStanding(currentStanding);
        })
        .catch((requestError) => {
          if (!cancelled) setError(requestError);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [user]);

  return { players, standing, loading, error };
}
