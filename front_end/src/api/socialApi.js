import { apiRequest } from "./client.js";

export const socialApi = {
  getUsers: (q) =>
    apiRequest(`/api/users/search?q=${encodeURIComponent(q)}`),

  getFriends: () =>
    apiRequest(`/api/users/friends`),

  removeFriend: (friendId) =>
    apiRequest(`/api/users/friends/${encodeURIComponent(friendId)}`, {
      method: "DELETE",
    }),

  updateUsername: (username) =>
    apiRequest("/api/auth/users/me", {
      method: "PUT",
      body: JSON.stringify({ username: username }),
    }),

  updateAvatar: (file) => {
    const body = new FormData();
    body.append("avatar", file);
    return apiRequest("/api/auth/users/me/avatar", {
      method: "PUT",
      body,
    });
  },

  getFriendRequests: () =>                       
    apiRequest(`/api/friend-requests/incoming`),
};
