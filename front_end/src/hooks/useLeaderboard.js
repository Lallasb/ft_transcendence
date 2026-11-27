import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi.js";

export default function useLeaderboard(user) {
  const [players, setPlayers] = useState([]);
  const [standing, setStanding] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) {
      setPlayers([]);
      setStanding(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      leaderboardApi.getPlayers(),
      leaderboardApi.getStanding(),
    ])
      .then(([leaderboard, currentStanding]) => {
        if (cancelled) return;
        setPlayers(leaderboard.items ?? leaderboard.players ?? leaderboard ?? []);
        setStanding(currentStanding);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  return { players, standing, loading, error };
}
