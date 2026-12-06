# Game Server API

Internal REST API of the Sudoku game server (Spring Boot).

- **Base URL (local):** `http://localhost:8082`
- **Format:** JSON in, JSON out. Always send `Content-Type: application/json` on POST requests.
- **Internal only:** these routes start with `/internal`. Browsers must not call them directly; the API gateway (`/api/...`) or the WebSocket service forwards the calls.
- **State:** games live in memory. A server restart deletes every game.

## Conventions

| Topic | Rule |
|---|---|
| Grid | 9x9 matrix of integers. `0` means an empty cell. |
| Indexes | `row` and `column` are 0-based (0 to 8). |
| Values | `val` is a digit from 1 to 9. |
| Solution | Never sent to clients. The server validates every move itself. |
| Levels | `Easy`, `Medium`, `Hard` (exact spelling). |
| Players | Each player has a private copy of the board inside the game. |
| Errors | Missing game or player returns `404`. See "Known limitations" for what is not validated yet. |

---

## 1. Create a game

`POST /internal/games`

Creates a game with a freshly generated puzzle and registers its players.

**Request body**

| Field | Type | Description |
|---|---|---|
| `level` | string | `Easy`, `Medium` or `Hard`. |
| `numPlayers` | integer | Number of players in the game. |
| `playerIds` | array of strings | One id per player. Same length as `numPlayers`. |

```json
{ "level": "Medium", "numPlayers": 2, "playerIds": ["12", "27"] }
```

**Response `200`**

| Field | Type | Description |
|---|---|---|
| `gameId` | string | Random UUID. Use it in every other call. |
| `grid` | 9x9 integers | The puzzle (given digits, `0` for empty). |

```json
{ "gameId": "3f6c...-uuid", "grid": [[0,2,0,...], ...] }
```

## 2. Get a player's game state

`GET /internal/games/{id}/{playerId}`

Returns the current board of one player, for example to restore the page after a reload or a reconnect.

**Path parameters:** `id` is the game id, `playerId` is the player's id.

**Response `200`**

| Field | Type | Description |
|---|---|---|
| `grid` | 9x9 integers | This player's current board (given digits plus accepted moves). |
| `mistakes` | integer | Wrong moves so far. |
| `finished` | boolean | `true` once this player completed the grid. |

**Errors:** `404` if the game or the player does not exist.

---

## 3. Get match progress

`GET /internal/games/{id}/progress`

Progress of every player in the game, for an opponent view. Contains counts only, never cell values.

**Response `200`:** an object keyed by player id.

```json
{
  "12": { "clues": 41, "mistakes": 1 },
  "27": { "clues": 38, "mistakes": 0 }
}
```

`clues` is the number of filled cells on that player's board (including the given ones).

**Errors:** `404` if the game does not exist.

---

## 4. Play a move

`POST /internal/games/{id}/moves`

Validates one digit against the stored solution.

**Request body**

| Field | Type | Description |
|---|---|---|
| `playerId` | string | Player making the move. Must belong to the game. |
| `row` | integer | 0 to 8. |
| `column` | integer | 0 to 8. |
| `val` | integer | 1 to 9. |

```json
{ "playerId": "12", "row": 0, "column": 4, "val": 7 }
```

**Response `200`**

| Field | Type | Description |
|---|---|---|
| `valid` | boolean | `true` if the digit matches the solution. |
| `mistakes` | integer | Total mistakes of this player after the move. |
| `grid` | 9x9 integers | This player's board after the move. |
| `finished` | boolean | `true` if this move completed the grid. |
| `winnerId` | string | Id of the player who made the move. Only meaningful when `finished` is `true`. |

**Behavior**
- A wrong digit increases `mistakes` by 1 and leaves the board unchanged.
- A correct digit is written to the player's board.
- The end time of the player is recorded when the grid is completed.

**Errors:** `404` if the game or the player does not exist.

---

## 5. Leave a game

`POST /internal/games/{id}/leave`

Removes a player from the game (quit, new puzzle, disconnect). When the last player leaves, the game is deleted.

**Request body**

```json
{ "playerId": "12" }
```

**Response `200`**

```json
{ "12": "left" }
```

**Errors:** `404` if the game does not exist.

---

## Typical flows

**Solo game (guest)**
1. `POST /internal/games` with one id in `playerIds` (for example `"0"`), keep `gameId`.
2. `POST /internal/games/{id}/moves` for each digit entered, using the same `playerId`.
3. Stop when `finished` is `true`. A guest result is not stored anywhere.
4. `POST /internal/games/{id}/leave` to free the game.

**Match**
1. The WebSocket service calls create with the matched players and sends `gameId` and `grid` to them.
2. Each move goes through the WebSocket service to `moves`.
3. The first move that returns `finished: true` decides the winner. The WebSocket service announces it.

---

## Quick tests with curl

```bash
# create
curl -i -X POST http://localhost:8082/internal/games \
  -H "Content-Type: application/json" \
  -d '{"level":"Medium","numPlayers":1,"playerIds":["0"]}'

# move (replace GAME_ID)
curl -i -X POST http://localhost:8082/internal/games/GAME_ID/moves \
  -H "Content-Type: application/json" \
  -d '{"playerId":"0","row":0,"column":0,"val":5}'

# state, progress, leave
curl -i http://localhost:8082/internal/games/GAME_ID/0
curl -i http://localhost:8082/internal/games/GAME_ID/progress
curl -i -X POST http://localhost:8082/internal/games/GAME_ID/leave \
  -H "Content-Type: application/json" -d '{"playerId":"0"}'
```

---

## Known limitations (to fix)

- Row, column and value are not range-checked: values outside 0 to 8 (row, column) or 1 to 9 (value) cause a `500` instead of a `400`.
- A missing `numPlayers`, `playerIds`, `playerId`, `row`, `column` or `val` causes a `500` instead of a `400`.
- Missing `level` returns `200` with `grid: 0` instead of a `400`.
- Moves are still accepted after the game is finished, and a second player can also reach `finished: true`. The winner must be decided once per game.
- `GET /internal/games/{id}/progress` and `GET /internal/games/{id}/{playerId}` share a path shape. `progress` wins over a player id, so a player must never be called `progress`.
- Score, elapsed time and the update of wins and best scores are not part of this API yet. They will be returned when the game finishes, and sent to the user service.
- The old `checkcell` endpoint has been removed. Use `moves` only.