import { apiRequest } from "./client.js";

export const playerApi = {
  getStats: (playerId) =>
    apiRequest(`/api/players/${encodeURIComponent(playerId)}/stats`),
};
