import { apiRequest } from "./client.js";

export const socialApi = {
  getUsers: (q) =>
    apiRequest(`/api/users/search?q=${encodeURIComponent(q)}`),

  getFriends: () =>
    apiRequest(`/api/users/friends`),

  removeFriend: (friendId) =>
    apiRequest(`/api/users/friends/`, {
      method: "DELETE",
      friendId : friendId,
    }),

  updateUsername: (username) =>
    apiRequest("/api/users/me", {
      method: "PUT",
      body: JSON.stringify({ username }),
    }),

  getFriendRequests: () =>                       
    apiRequest(`/api/friend-requests/incoming`),

  sendFriendRequest: (toUserId) =>
    apiRequest(`/api/friend-requests`, {
      method: "POST",
      body: JSON.stringify({ toUserId }),
    }),

  acceptFriendRequest: (requestId) =>
    apiRequest(`/api/friend-requests/${encodeURIComponent(requestId)}/accept`, {
      method: "POST",
    }),

  declineFriendRequest: (requestId) =>
    apiRequest(`/api/friend-requests/${encodeURIComponent(requestId)}/decline`, {
      method: "POST",
    }),

  getDeclinedFriendRequests: () =>
    apiRequest(`/api/friend-requests/declined`),
};
