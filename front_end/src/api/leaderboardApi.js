import { apiRequest } from "./client.js";

export const leaderboardApi = {
  getPlayers: (page = 0, size = 20) =>
    apiRequest(`/api/leaderboard?page=${page}&size=${size}`),
  getStanding: () => apiRequest("/api/leaderboard/me"),
};
