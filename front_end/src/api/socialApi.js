const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const body = await response.json();
      message = body.message || message;
    } catch {
      // no power left ,enaugh for today to handle  those  throw errors
    }
    throw new Error(message);
  }

  // well  the request succed  but  nothing return the body is empty
  if (response.status === 204) return null;
  return response.json();
}

export const socialApi = {
  getFriends: () => request("/api/social/friends"),
  getFriendRequests: () => request("/api/social/friend-requests"),
  sendFriendRequest: (userId) => 
    request(`/api/social/friend-requests/${encodeURIComponent(userId)}`, {
      method: "POST",
    }),
  acceptFriendRequest: (requestId) =>
    request(`/api/social/friend-requests/${encodeURIComponent(requestId)}/accept`, {
      method: "POST",
    }),
  declineFriendRequest: (requestId) =>
    request(`/api/social/friend-requests/${encodeURIComponent(requestId)}/decline`, {
      method: "POST",
    }),
};
