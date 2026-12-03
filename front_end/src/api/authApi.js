import { apiRequest } from "./client.js";

export const authApi = {
  getSession: () =>
    apiRequest("/api/auth/me", { redirectOnUnauthorized: false }),
  signIn: (username, password) =>
    apiRequest("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  signUp: (username, email, password, answer) =>
    apiRequest("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ username, email, password, answer }),
    }),

};
