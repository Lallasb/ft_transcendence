# `client.js` implementation

Create the shared HTTP client here.

## Responsibilities

- Store or receive the backend base URL from environment configuration.
- Build request URLs safely.
- Send JSON headers when a request has a body.
- Attach the authenticated session or token using the chosen project authentication strategy.
- Parse successful JSON responses.
- Normalize HTTP failures into one consistent error shape.
- Handle `401 Unauthorized` distinctly so hooks can clear the session.
- Avoid returning success-shaped fallback data when the backend fails.

## Consumers

- `authApi`
- `journalApi`
- `leaderboardApi`
- `socialApi`
- `matchApi`
