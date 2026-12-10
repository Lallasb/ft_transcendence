const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");

export async function apiRequest(path, { redirectOnUnauthorized = true, ...options } = {}) {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const status = Number(response.headers.get("X-Error-Status")) || response.status;

  if (status >= 400) {
    let message = `Request failed with status ${status}`;
    try {
      const body = await response.json();
      message = body.message ?? body.detail ?? message;
    } catch {
    }
    const error = new Error(message);
    error.status = status;
    if (status === 401 && redirectOnUnauthorized) {
      window.location.assign("/login");
    }
    throw error;
  }

  if (response.status === 204) return null;
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}
