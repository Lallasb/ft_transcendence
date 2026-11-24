# Game Socket Integration

## Overview

The frontend uses a React context to manage the WebSocket connection used for
game and match events. The standalone startup socket component was removed.

## Files

- `src/websocket/GameSocketContext.jsx`
  - Creates the `/ws/user` WebSocket connection.
  - Provides `send`, `subscribe`, connection status, and game state.
  - Reconnects automatically with exponential backoff.
  - Uses `wss://` when the page uses HTTPS and `ws://` otherwise.
- `src/websocket/ChatSocketContext.jsx`
  - Owns chat messages and unread state.
- `src/websocket/FriendSocketContext.jsx`
  - Owns friend requests and online/offline state.
- `src/main.jsx`
  - Mounts `GameSocketProvider` around the application.
- `src/App.jsx`
  - Reads the socket API with `useGameSocket`.
  - Sends game and match events to the socket.
- `src/hooks/useBoard.js`
  - Calls `onMove` when a selected cell is placed or erased.
- `src/hooks/useMatch.js`
  - Sends match search, start, and leave events.

## Game Events

The frontend sends JSON messages in this format:

```json
{
  "gameId": "local-match",
  "row": 1,
  "column": 3,
  "value": 7
}
```

`gameId` is the active match identifier. `row` and `column` identify the
selected Sudoku cell directly.

## Disconnection Handling

Events sent while the socket is disconnected are stored in a pending-events
queue. The context sends them after a successful reconnection.

If the socket closes, the context attempts to reconnect after a delay. The
delay starts at one second and doubles until it reaches 30 seconds.

## Backend Contract

The backend can receive and validate game events on:

```text
/ws/game
```

The WebSocket message format is JSON. Each user input contains only the
game ID, row, column, and digit selected by the user.

The frontend does not validate Sudoku correctness and does not process validity
responses in the board state. Backend validation determines whether the move is
correct.

The backend should return only the game result fields needed by the frontend:

```json
{
  "gameId": "local-match",
  "valid": false,
  "mistakes": 2
}
```

The context exposes this response through `gameResult`:

```js
const { gameResult } = useGameSocket();
```
