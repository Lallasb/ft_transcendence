import { apiRequest } from "./client.js";

export const journalApi = {
  getJournal: () => apiRequest("/api/journal"),
  saveResult: (game) =>
    apiRequest("/api/journal", {
      method: "POST",
      body: JSON.stringify(game),
    }),
};
