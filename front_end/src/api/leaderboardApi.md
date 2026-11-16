# `leaderboardApi.js` implementation

Replace the static leaderboard data with server data.

## Operations

- Load a paginated leaderboard.
- Load the signed-in user's rank and standing.
- Load a player's public profile.
- Request the next page when the user selects “Show more”.

## Integration points

- Replace the static `PLAYERS` source in `Tournament.jsx`.
- Preserve the player shape consumed by `ProfileModal.jsx`.
- Treat rank, score, wins, losses, and win rate as server-provided values.
- Add loading, empty, and error states to the tournament view.
