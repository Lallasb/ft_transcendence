# Latin Squares frontend

The frontend is a React application built with Vite. It contains the Sudoku
board, account/profile UI, leaderboard and journal views, friend search and
requests, chat, and matchmaking screens.

## Backend integration

The frontend uses REST clients for authentication, puzzles, profiles, social
features, the leaderboard, and the game journal. The game and chat clients use
the shared WebSocket connection. These flows require the backend routes and
message contracts to match the corresponding clients in `src/api` and
`src/websocket`.

Friend challenges still require a backend event contract for sending,
accepting, declining, and starting a challenge.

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
