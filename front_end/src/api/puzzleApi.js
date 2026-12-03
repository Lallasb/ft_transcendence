import { apiRequest } from "./client.js";

export function getPuzzle(level) {
  return apiRequest("/api/games", {
    method: "POST",
    body: JSON.stringify({
      level,
      numPlayers: 1,
      playerIds: ["0"],
    }),
  });
}
