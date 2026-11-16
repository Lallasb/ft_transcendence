# `matchApi.js` implementation

Connect random matchmaking, friend invitations, cooperative matches, and versus matches.

## HTTP operations

- Create or join a random match.
- Accept or decline a friend invitation.
- Leave a match.
- Load the initial match state.
- Submit a completed result.

## Real-time operations

Use the project's selected WebSocket or server-sent events transport for:

- Match found.
- Match started.
- Player joined or left.
- Move placed.
- Opponent progress changed.
- Match finished.
- Match error or disconnect.

## Integration points

- Replace the simulated state in `useMatch.js`.
- Keep the UI-level match fields expected by `Board.jsx` and `MatchBar.jsx`.
- Treat the server as authoritative for moves, phase, winner, and score.
- Add reconnect handling and visible connection status.
- Stop listeners and close the connection when leaving the match or unmounting.
- Do not silently fall back to the current fake opponent.
