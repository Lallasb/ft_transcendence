import { apiRequest } from "./client.js";

export const gameApi = {
  createGuestGame: (level) =>
    apiRequest("/api/games", {
      method: "POST",
      body: JSON.stringify({
        level,
        numPlayers: 1,
        playerIds: ["0"],
      }),
    }),

  submitGuestMove: (gameId, row, column, value) =>
    apiRequest(`/api/games/${encodeURIComponent(gameId)}/moves`, {
      method: "POST",
      body: JSON.stringify({
        row,
        column,
        val: value,
        playerId: "0",
      }),
    }),

  leaveGuestGame: (gameId) =>
    apiRequest(`/api/games/${encodeURIComponent(gameId)}`, {
      method: "DELETE",
    }),
};
