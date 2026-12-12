# Latin Squares — Public API

The public API lets external clients play **guest Sudoku games** and read **player statistics**.

- **Base URL:** `https://<host>:4443/public/api`
- **Protocol:** HTTPS only. Plain HTTP (`http://<host>:8080`) is redirected with `301` to HTTPS.
- **Format:** JSON in, JSON out (`Content-Type: application/json`).
- **Service:** `public-api-service` (Spring Boot), behind the nginx reverse proxy of the `frontend` container.

---

## 1. Authentication — API key

Every request must send the API key in a header:

```
X-API-KEY: <your API key>
```

The key is defined in the `.env` file (`API_KEY=...`, see `.env.example`). It is never committed to Git.

| Case | Status | Body |
|---|---|---|
| Header missing or wrong | `401` | `{"error":"Invalid or missing API key"}` |

> The API key identifies the **client application**, not a user.
> That is why the public API only allows the **guest player** (`playerId = "0"`) to play.
> Registered users play through the website (WebSocket + `jwt-token` cookie).

---

## 2. Rate limiting

- **300 requests per minute** per client IP (fixed 60-second window).
- Over the limit:

| Status | Body |
|---|---|
| `429` | `{"error":"Rate limit exceeded. Max 300 requests per minute."}` |

---

## 3. Endpoints overview

| # | Method | Path | Description |
|---|---|---|---|
| 1 | `POST` | `/games` | Create a guest game |
| 2 | `GET` | `/games/{gameId}` | Get the progress of a game |
| 3 | `PUT` | `/games/{gameId}/moves` | Play a move (set a cell value) |
| 4 | `GET` | `/games/{gameId}/ranking` | Get the ranking of a game |
| 5 | `DELETE` | `/games/{gameId}` | Leave (end) a game |
| 6 | `GET` | `/players/{playerId}/stats` | Get the statistics of a player |

Games live in the memory of `game-server`. Player statistics are read from the PostgreSQL database (`game_db`, table `players`).

---

## 4. Endpoints

### 4.1 `POST /games` — Create a guest game

**Body**

| Field | Type | Rules |
|---|---|---|
| `level` | string | `"Easy"`, `"Medium"` or `"Hard"` |
| `numPlayers` | int | must be `1` (the guest can only play solo) |
| `playerIds` | string[] | must be `["0"]` |

```json
{ "level": "Easy", "numPlayers": 1, "playerIds": ["0"] }
```

**Response `200`**

```json
{
  "grid": [[5,2,1,0,7,6,0,3,0], "... 9 rows of 9 cells ..."],
  "gameId": "5fdca968-8116-4bdd-905e-b49ab68cee24"
}
```

- `grid`: 9×9 puzzle, `0` = empty cell.
- `gameId`: UUID used by all the other `/games` endpoints.

**Errors**

| Status | When | Body example |
|---|---|---|
| `400` | bad level | `{"message":"level must be one of [Easy, Medium, Hard]","field":"level","status":400}` |
| `400` | `numPlayers` not between 1 and 3 | `{"message":"numPlayers must be between 1 and 3","field":"numPlayers","status":400}` |
| `400` | guest in a multiplayer game | `{"message":"the guest id is only allowed in a solo game","field":"playerIds","status":400}` |
| `403` | a `playerId` other than `"0"` | `{"message":"Only a guest (playerId \"0\") can play through this API"}` |

```bash
curl -k -X POST https://localhost:4443/public/api/games \
  -H "X-API-KEY: $API_KEY" -H "Content-Type: application/json" \
  -d '{"level":"Easy","numPlayers":1,"playerIds":["0"]}'
```

---

### 4.2 `GET /games/{gameId}` — Game progress

**Response `200`**

```json
{ "players": [ { "playerId": "0", "clues": 40, "mistakes": 0 } ] }
```

- `clues`: number of filled cells (given cells + correct moves). `81` = grid complete.
- `mistakes`: number of wrong moves (3 mistakes = game lost).

**Errors**

| Status | Body example |
|---|---|
| `404` | `{"message":"Game <gameId> not found"}` |

```bash
curl -k https://localhost:4443/public/api/games/$GAME_ID -H "X-API-KEY: $API_KEY"
```

---

### 4.3 `PUT /games/{gameId}/moves` — Play a move

**Body**

| Field | Type | Rules |
|---|---|---|
| `row` | int | `0` to `8` |
| `column` | int | `0` to `8` |
| `val` | int | `1` to `9` (`0` is accepted but never counts as a move) |
| `playerId` | string | must be `"0"` |

```json
{ "row": 0, "column": 3, "val": 4, "playerId": "0" }
```

**Response `200`**

```json
{
  "valid": true,
  "mistakes": 0,
  "grid": [[5,2,1,4,7,6,0,3,0], "..."],
  "finished": false,
  "win": false,
  "winnerId": ""
}
```

| Field | Meaning |
|---|---|
| `valid` | `true` if the value is correct for this cell |
| `mistakes` | total wrong moves of the player |
| `grid` | the player's grid after the move |
| `finished` | `true` when the game is over (grid complete or 3 mistakes) |
| `win` | `true` if the player completed the grid |
| `winnerId` | id of the winner when the game is over, else `""` |

Rules:

- A wrong value adds 1 mistake. At **3 mistakes** the game is lost and ends.
- A move on a cell that is already filled returns `"valid": false` and does **not** add a mistake.
- When the game is finished it is removed, so later calls return `404`.

**Errors**

| Status | When | Body example |
|---|---|---|
| `400` | `row` / `column` / `val` out of range | `{"message":"column must be between 0 and 8","field":"column","status":400}` |
| `400` | missing or malformed field | Spring default error body |
| `403` | `playerId` other than `"0"` | `{"message":"Only a guest (playerId \"0\") can play through this API"}` |
| `404` | game not found | `{"message":"Game <gameId> not found"}` |

```bash
curl -k -X PUT https://localhost:4443/public/api/games/$GAME_ID/moves \
  -H "X-API-KEY: $API_KEY" -H "Content-Type: application/json" \
  -d '{"row":0,"column":3,"val":4,"playerId":"0"}'
```

---

### 4.4 `GET /games/{gameId}/ranking` — Game ranking

**Response `200`**

```json
{ "finished": false, "rank": [""], "scores": [0] }
```

- `rank`: player ids ordered from first to last (filled when the game is finished).
- `scores`: score of each player, in the same order as `rank`.

**Errors**

| Status | Body example |
|---|---|
| `404` | `{"message":"Game <gameId> not found"}` |

```bash
curl -k https://localhost:4443/public/api/games/$GAME_ID/ranking -H "X-API-KEY: $API_KEY"
```

---

### 4.5 `DELETE /games/{gameId}?playerId=0` — Leave a game

`playerId` is optional and defaults to `"0"`. Leaving a solo game ends it.

**Response `200`**

```json
{ "GameFinished": true, "WinnerId": "" }
```

**Errors**

| Status | When | Body example |
|---|---|---|
| `403` | `playerId` other than `"0"` | `{"message":"Only a guest (playerId \"0\") can play through this API"}` |
| `404` | game not found (or already finished) | `{"message":"Game <gameId> not found"}` |

```bash
curl -k -X DELETE "https://localhost:4443/public/api/games/$GAME_ID?playerId=0" -H "X-API-KEY: $API_KEY"
```

---

### 4.6 `GET /players/{playerId}/stats` — Player statistics

Reads the `players` table of `game_db`. Guest games are never recorded, so `"0"` has no statistics.

**Response `200`**

```json
{
  "playerId": "4",
  "rank": 1,
  "wins": 1,
  "bestScore": 0,
  "cumulativeScore": 0,
  "easyBestTimeMs": 0,
  "mediumBestTimeMs": 2087,
  "hardBestTimeMs": 0
}
```

- `rank`: global position of the player (most wins, then highest cumulative score, then best score).
- `*BestTimeMs`: best winning time per level in milliseconds (`0` = no win yet at this level). Forfeit wins (the opponents left or lost) are counted too.

**Errors**

| Status | Body example |
|---|---|
| `404` | `{"message":"Player 99999 not found"}` |

```bash
curl -k https://localhost:4443/public/api/players/4/stats -H "X-API-KEY: $API_KEY"
```

---

## 5. Status codes summary

| Code | Meaning |
|---|---|
| `200` | Success |
| `301` | HTTP request redirected to HTTPS |
| `400` | Invalid input |
| `401` | Missing or wrong API key |
| `403` | Forbidden: only the guest (`"0"`) can play through this API |
| `404` | Game or player not found, or unknown path (`{"error":"Not found"}`) |
| `429` | Rate limit exceeded |
| `500` | Internal server error |

> `curl -k` skips certificate verification because the development certificate is self-signed.