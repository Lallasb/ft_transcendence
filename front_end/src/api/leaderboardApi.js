import { apiRequest } from "./client.js";

export const leaderboardApi = {
  getPlayers: ( size = 20) =>
    apiRequest(`/api/leaderboard?size=${size}`),
  getStanding: () => apiRequest("/api/leaderboard/me"),
};
