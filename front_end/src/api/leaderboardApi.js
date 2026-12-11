import { apiRequest } from "./client.js";

export const leaderboardApi = {
  getPlayers: (id ,size = 20) =>
    apiRequest(`/api/leaderboard/${encodeURIComponent(id)}?size=${size}`),
};
