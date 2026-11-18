// // auth.js
// const API = "/api/auth";

// async function register(username, password) {
//   const res = await fetch(`${API}/register`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ username, password }),
//   });
//   if (!res.ok) throw new Error("Register failed");
//   return res.json();
// }

// async function login(username, password) {
//   const res = await fetch(`${API}/login`, {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({ username, password }),
//   });
//   if (!res.ok) throw new Error("Wrong username or password");
//   const data = await res.json();
//   localStorage.setItem("token", data.token);   // keep the token
//   return data;
// }

// function logout() {
//   localStorage.removeItem("token");
// }

// // use this for every protected request
// async function authFetch(url, options = {}) {
//   const token = localStorage.getItem("token");
//   return fetch(url, {
//     ...options,
//     headers: {
//       ...options.headers,
//       Authorization: `Bearer ${token}`,
//     },
//   });
// }