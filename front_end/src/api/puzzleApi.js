import { apiRequest } from "./client.js";

export function getPuzzle(level) {
  return apiRequest(`/api/puzzles?level=${encodeURIComponent(level)}`);
}
