import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi.js";
import { playerApi } from "../api/playerApi.js";

export default function useLeaderboard(user, ready) {
  const [players, setPlayers] = useState([]);
  const [standing, setStanding] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!ready) return;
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
            if (!player || typeof player !== "object") return null;

            try {
              const profile = await playerApi.getUsername(player.playerId);
              if (!profile) return null;
              const profileName = profile?.username ?? profile?.name;
              const username = typeof profileName === "string"
                ? profileName.trim()
                : "";
              return {
                ...player,
                username,
              };
            } catch {
              return {
                ...player,
                username: "",
              };
            }
          }),
        );

        if (cancelled) return;
        const validPlayers = resolvedPlayers.filter(Boolean);
        setPlayers(validPlayers);

        if (user?.id != null) {
          const playerId = String(user.id);
          setStanding(
            validPlayers.find((player) => String(player.playerId) === playerId) ?? null,
          );
        }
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
  }, [user, ready]);

  return { players, standing, loading, error };
};

