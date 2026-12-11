
import { useEffect, useState } from "react";
import { leaderboardApi } from "../api/leaderboardApi.js";
import { playerApi } from "../api/playerApi.js";
import { useWebSocket } from "../websocket/WebSocketContext.jsx";

export default function useLeaderboard(user, ready) {
  const [players, setPlayers] = useState([]);
  const [standing, setStanding] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);
  const { subscribe } = useWebSocket();
  useEffect(() => {
    return subscribe("leaderboard.updated", () =>
      setVersion((v) => v + 1)
    );
  }, [subscribe]);

  useEffect(() => {
    if (!ready) return;

    let cancelled = false;

    setLoading(true);
    setError(null);
    if (!user)
      return;
    const userID = !user ? 0 :user.id;
    console.log(userID);
    leaderboardApi.getPlayers(userID,37)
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
          })
        );

        if (cancelled) return;

        const validPlayers = resolvedPlayers.filter(Boolean);

        setPlayers(validPlayers);

        const playerId = user?.id != null
          ? String(user.id)
          : null;

        setStanding(
          playerId
            ? validPlayers.find(
                (player) => String(player.playerId) === playerId
              ) ?? null
            : null
        );
      })
      .catch((requestError) => {
        if (!cancelled) {
          setError(requestError);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [user, ready, version]);

  return { players, standing, loading, error };
}
