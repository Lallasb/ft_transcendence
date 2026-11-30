import { apiRequest } from "./client.js";


export function getPuzzle(level) {

  return apiRequest(`/api/games?level=${encodeURIComponent(level)}`);
}