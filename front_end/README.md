# Latin Squares frontend

The frontend is a React application built with Vite. It contains the Sudoku
board, account/profile UI, leaderboard and journal views, friend search and
requests, chat, and matchmaking screens.

## Backend integration

The frontend uses a shared authenticated WebSocket connection for solo and
multiplayer gameplay, chat, and live friend-request notifications. The
WebSocket event names, payloads, and server-authoritative game-session resume
flow are documented in
[WEBSOCKET_CONTRACT.md](./WEBSOCKET_CONTRACT.md). The backend must implement
that contract. Active game boards are not persisted in browser storage;
refresh recovery depends on the backend returning the active session.

REST remains in use for authentication, profiles, friend lists, loading
pending friend requests, the leaderboard, and the game journal. The game
lifecycle (creation, moves, and session resume), friend-request creation and
responses, chat, and live notifications are WebSocket-driven.

## Development and release check

Run Vite from this directory for hot reload:

```bash
npm run dev
```

Run the production build check before release:

```bash
npm run check
```

The check currently verifies that Vite can build the frontend. Automated
component tests and linting are not configured yet.
