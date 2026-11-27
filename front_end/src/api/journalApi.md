# `journalApi.js` implementation

Persist completed puzzles and retrieve the authenticated user's history and statistics.

## Operations

- Load the current user's journal.
- Load aggregate statistics.
- Save a completed solo or multiplayer result.
- Optionally load the current daily puzzle metadata.

## Data to send

- Puzzle identifier.
- Difficulty.
- Game mode.
- Opponent identifier when applicable.
- Duration in seconds.
- Result.

## Integration points

- Replace the in-memory storage in `useJournal.js`.
- Keep `useJournal.js` responsible for UI state.
- Use server-calculated wins, losses, scores, and best times.
- Support pagination if the journal grows beyond the first page.
