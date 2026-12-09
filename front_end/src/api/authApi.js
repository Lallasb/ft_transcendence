import { apiRequest } from "./client.js";

let sessionRequest = null;

const getSession = () => {
  if (!sessionRequest) {
    let request;
    request = apiRequest("/api/auth/me", { redirectOnUnauthorized: false })
      .finally(() => {
        if (sessionRequest === request) sessionRequest = null;
      });
    sessionRequest = request;
  }
  return sessionRequest;
};

export const authApi = {
  getSession,
  signIn: async (username, password) => {
    await apiRequest("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ username, password: password }),
    });
    sessionRequest = null;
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
    sessionRequest = null;
  },
};
