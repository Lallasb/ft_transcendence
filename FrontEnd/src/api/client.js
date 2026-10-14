const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');

function getToken() {
  return localStorage.getItem('token');
}

function getErrorMessage(payload, status) {
  if (typeof payload === 'string' && payload) return payload;
  if (payload?.message) return payload.message;
  if (payload?.error) return payload.error;
  return `Request failed with status ${status}.`;
}

export async function request(path, options = {}) {
  const { body, headers = {}, ...requestOptions } = options;
  const token = getToken();
  const url = `${API_BASE_URL}${path}`;
  const requestBody = body === undefined ? undefined : JSON.stringify(body);
  const safeBody = body && typeof body === 'object' ? { ...body, password: body.password ? '[redacted]' : undefined } : body;

  console.info('[API request]', requestOptions.method || 'GET', url, safeBody);

  const response = await fetch(url, {
    ...requestOptions,
    headers: {
      Accept: 'application/json',
      ...(requestBody ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: requestBody,
  });

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const error = new Error(getErrorMessage(payload, response.status));
    error.status = response.status;
    console.error('[API response]', response.status, url, error.message);
    throw error;
  }

  console.info('[API response]', response.status, url);
  return payload;
}

export const api = {
  login: (credentials) => request('/auth/login', { method: 'POST', body: credentials }),
  register: (credentials) => request('/auth/register', { method: 'POST', body: credentials }),
  getProfile: () => request('/users/me'),
  getPuzzle: (difficulty) => request(`/puzzles?difficulty=${encodeURIComponent(difficulty)}`),
  createMatch: (payload) => request('/matches', { method: 'POST', body: payload }),
  getMatch: (matchId) => request(`/matches/${encodeURIComponent(matchId)}`),
  submitMove: (matchId, payload) => request(`/matches/${encodeURIComponent(matchId)}/moves`, { method: 'POST', body: payload }),
  getChatMessages: (matchId) => request(`/chat/messages${matchId ? `?matchId=${encodeURIComponent(matchId)}` : ''}`),
  sendChatMessage: (payload) => request('/chat/messages', { method: 'POST', body: payload }),
  getLeaderboard: () => request('/leaderboard'),
  getFriends: () => request('/friends'),
  sendFriendRequest: (username) => request('/friends/requests', { method: 'POST', body: { username } }),
};

export function normalizeAuthResponse(response) {
  const user = response?.user || response?.data?.user || response?.data || response;
  const token = response?.token || response?.accessToken || response?.data?.token;
  if (!token || !user) throw new Error('The authentication response is missing a token or user.');
  return {
    ...user,
    token,
    username: user.username || user.name,
    avatarUrl: user.avatarUrl || user.avatar || null,
  };
}
