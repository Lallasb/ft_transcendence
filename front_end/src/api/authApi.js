import { apiRequest } from "./client.js";

export const authApi = {
  getSession: async () => {
    return apiRequest("/api/auth/me", { redirectOnUnauthorized: false });
  },
  signIn: async (username, password) => {
    await apiRequest("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ username, password: password }),
    });
    return authApi.getSession();
  },
  signUp: async (username, email, password, question, answer) => {
    await apiRequest("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ username, email, password, question, answer }),
    });
    return authApi.signIn(username, password);
  },
  signOut: async () => {
    await apiRequest("/api/auth/signout", {
      method: "POST",
      redirectOnUnauthorized: false,
    });
  },
};
