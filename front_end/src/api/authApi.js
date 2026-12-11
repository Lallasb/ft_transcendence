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
    const result = await apiRequest("/api/auth/signin", {
      method: "POST",
      body: JSON.stringify({ username, password: password }),
      redirectOnUnauthorized: false,
    });
    if (result?.message) throw new Error(result.message);
    sessionRequest = null;
    return authApi.getSession();
  },
  signUp: async (username, email, password, question, answer) => {
    const result = await apiRequest("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({ username, email, password, question, answer }),
    });
    if (result?.message) throw new Error(result.message);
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
