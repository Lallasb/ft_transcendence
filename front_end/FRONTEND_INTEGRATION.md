# Ninefold frontend integration map

> Open [`FRONTEND_INTEGRATION.canvas`](./FRONTEND_INTEGRATION.canvas) in Obsidian for the visual map. This page is the readable reference for integrating the frontend with backend services.

## 1. What exists today

The frontend is a React 18 + Vite application. [`App`](./src/App.jsx) is the composition root:

```mermaid
flowchart TD
    main["main.jsx"] --> app["App.jsx"]
    app --> i18n["I18n.Provider"]
    i18n --> header["Header"]
    i18n --> play["Play view"]
    i18n --> tournament["Tournament view"]
    play --> board["Board"]
    play --> controls["Controls"]
    play --> matches["LiveMatches"]
    play --> aside["Aside"]
    app --> modals["AuthModal + ProfileModal"]
    app --> footer["Footer"]
```

The current UI is intentionally frontend-only. It uses local React state, `localStorage`, static arrays, and simulated match data. Backend integration should replace those sources behind hooks or service functions instead of spreading fetch calls through components.

## 2. Source map

| Area | Entry points | Responsibility |
|---|---|---|
| Composition | [`src/App.jsx`](./src/App.jsx) | View switching, shared state, modal orchestration |
| Board UI | [`src/components/Board.jsx`](./src/components/Board.jsx), [`src/components/Controls.jsx`](./src/components/Controls.jsx) | 9x9 grid, selection, digits, pause, restart |
| Match UI | [`src/components/MatchBar.jsx`](./src/components/MatchBar.jsx), [`src/components/LiveMatches.jsx`](./src/components/LiveMatches.jsx) | Match phase, opponent progress, event feed |
| Social UI | [`src/components/Messages.jsx`](./src/components/Messages.jsx), [`src/components/Searchbar.jsx`](./src/components/Searchbar.jsx), [`src/components/RequestFreinds.jsx`](./src/components/RequestFreinds.jsx) | Messages, user search, friend requests, invites |
| Account UI | [`src/components/AuthModal.jsx`](./src/components/AuthModal.jsx), [`src/components/ProfileModal.jsx`](./src/components/ProfileModal.jsx) | Sign in/up form and public profile |
| Ranking UI | [`src/components/Tournament.jsx`](./src/components/Tournament.jsx), [`src/leaderboard.js`](./src/leaderboard.js) | Ranking list, player profile opening, score display |
| Local state | [`src/hooks/`](./src/hooks/) | Board, timer, journal, preferences, auth form, match simulation |
| Shared presentation | [`src/i18n.jsx`](./src/i18n.jsx), [`src/index.css`](./src/index.css) | Translations, RTL direction, theme tokens |

## 3. State ownership

```mermaid
flowchart LR
    app["App.jsx"] --> prefs["usePreferences"]
    app --> board["useBoard"]
    app --> timer["useTimer"]
    app --> journal["useJournal"]
    app --> match["useMatch"]
    app --> challenge["useFriendChallenges"]
    prefs --> storage["localStorage"]
    board --> boardUI["Board + Controls"]
    timer --> boardUI
    match --> matchUI["MatchBar + LiveMatches"]
    journal --> aside["Aside"]
    challenge --> matchUI
```

### State that should become server-backed

- `user`: authenticated session, current user, sign-out.
- `journal` and `stats`: completed games and aggregate statistics.
- `PLAYERS`: leaderboard rows and player profiles.
- `FRIENDS`, messages, and friend requests.
- `useMatch`: matchmaking, match phase, moves, opponent events, and results.
- Daily puzzle metadata and the initial puzzle grid.

### State that should remain client-side

- Selected cell and temporary pencil notes.
- Undo history for the current board.
- Pause state and display timer, unless the server is authoritative for timed matches.
- Open/closed popovers and modals.
- Language, theme, and display-name preferences can remain local until account settings are required.

## 4. Recommended integration boundary

Create a small API layer before connecting components:

```text
src/
  api/
    client.js          # base URL, JSON, auth headers, error normalization
    authApi.js         # signIn, signUp, signOut, session
    puzzleApi.js       # daily puzzle, submit result
    socialApi.js       # users, friends, requests, messages
    matchApi.js        # matchmaking, match state, move events
    leaderboardApi.js  # rankings and player profiles
  hooks/
    ...                # UI-facing hooks call api/*, not fetch directly
```

The component contract should stay close to the current props. For example, `Board` should continue receiving board state and callbacks; only `useBoard` changes from local state to API-aware state.

```mermaid
flowchart LR
    component["React components"] --> hook["Feature hook"]
    hook --> api["src/api/*"]
    api --> http["HTTP REST"]
    api --> ws["WebSocket / SSE"]
    http --> backend["Backend services"]
    ws --> backend
```

## 5. Backend contract checklist

The exact URLs can be chosen by the backend team, but the payload shape should preserve these concepts.

### Authentication

| Operation | Minimum response |
|---|---|
| `POST /auth/signup` | `{ user, session }` |
| `POST /auth/signin` | `{ user, session }` |
| `GET /auth/me` | `{ user }` |
| `POST /auth/signout` | empty success |

`user` should contain a stable `id` and `username`. The frontend should not treat a username as an identity key.

### Puzzle and solo game

```json
{
  "puzzleId": "daily-2026-10-22",
  "level": "Medium",
  "givens": [[0, 4, 0]],
  "solutionVersion": 1
}
```

Submit only validated game results, not the complete solution:

```json
{
  "puzzleId": "daily-2026-10-22",
  "level": "Medium",
  "durationSeconds": 512,
  "result": "solved"
}
```

### Leaderboard and profiles

`Tournament` needs a paginated list of players. Each row currently expects:

```json
{
  "id": "user-123",
  "nick": "jilali",
  "played": 24,
  "wins": 18,
  "losses": 6,
  "secs": 12345,
  "best": 384,
  "score": 1200,
  "joined": "2026-01-15T00:00:00Z"
}
```

The server should calculate `score`, rank, and win rate inputs. Do not rely on the client-side static [`PLAYERS`](./src/leaderboard.js) list for authoritative ranking.

### Social features

Recommended resources:

- `GET /users?query=...`
- `POST /friend-requests`
- `GET /friend-requests`
- `POST /friend-requests/:id/accept`
- `POST /friend-requests/:id/decline`
- `GET /conversations/:friendId/messages`
- `POST /conversations/:friendId/messages`
- `POST /matches/invites`

### Real-time matches

Use HTTP to create or join a match, then WebSocket (or SSE for server-to-client updates) for events:

```json
{ "type": "match.found", "matchId": "m-42", "opponent": { "id": "u-2", "name": "jilali" } }
{ "type": "match.started", "mode": "vs", "channel": { "joined": 2, "capacity": 2 } }
{ "type": "move.placed", "index": 12, "value": 7, "playerId": "u-2" }
{ "type": "match.finished", "winner": "u-1", "durationSeconds": 488 }
```

The client should treat the server as authoritative for opponent moves, match phase, winner, and score. `useMatch` should expose the same UI-level fields currently consumed by [`Board`](./src/components/Board.jsx) and [`MatchBar`](./src/components/MatchBar.jsx).

## 6. Integration sequence

1. Add `src/api/client.js` with one error format and the configured API base URL.
2. Replace `useauthen`'s `handleSubmit` with sign-in/sign-up requests and explicit loading/error states.
3. Add a session bootstrap in `App` so refresh restores the authenticated user.
4. Replace `PLAYERS` with a paginated leaderboard hook.
5. Load the daily puzzle and submit completed solo games.
6. Replace local social arrays with REST queries and mutations.
7. Replace `useMatch` simulation with a WebSocket-backed match hook.
8. Add reconnect, unauthorized, loading, empty, and error states to each feature.

## 7. Definition of done for an integration

- No authoritative user, score, puzzle, or match result comes from a hard-coded array.
- Every async action exposes loading and error states.
- `401` responses clear the session and open the existing auth flow.
- WebSocket disconnects are visible and recoverable; no silent fallback to fake data.
- Mutations update the local UI only after a successful server response, or clearly mark optimistic updates.
- The frontend still builds with `npm run build`.

## 8. Current gaps to explain to peers

- [`useauthen.js`](./src/hooks/useauthen.js) currently prevents form submission but does not call a server.
- [`useMatch.js`](./src/hooks/useMatch.js) creates a local opponent and never sends moves.
- [`useJournal.js`](./src/hooks/useJournal.js) keeps statistics only in memory.
- [`useFriendChallenges.js`](./src/hooks/useFriendChallenges.js) stores invitations locally.
- [`Tournament.jsx`](./src/components/Tournament.jsx) imports static player data.
- [`Messages.jsx`](./src/components/Messages.jsx) uses local friends and thread state.
- [`Aside.jsx`](./src/components/Aside.jsx) contains fixed daily and streak values.

These are integration seams, not reasons to rewrite the UI. Keep the existing component interfaces stable while replacing the data providers beneath them.
