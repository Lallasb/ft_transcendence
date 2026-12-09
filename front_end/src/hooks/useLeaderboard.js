import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi.js";
import { playerApi } from "../api/playerApi.js";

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
      .then(async (leaderboard) => {
        if (cancelled) return;
        if (!Array.isArray(leaderboard)) {
          throw new Error("Leaderboard response was not a list of players.");
        }

        const resolvedPlayers = await Promise.all(
          leaderboard.map(async (player) => {
            try {
              const profile = await playerApi.getUsername(player.playerId);
              const username = (profile?.username ?? profile?.name ?? "").trim()
              return {
                ...player,
                username,
              };
            } catch {
            }
          }),
        );


        if (cancelled) return;
        setPlayers(resolvedPlayers);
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
};
