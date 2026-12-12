*This project has been created as part of the 42 curriculum by moouhida, lasoubai, h-el-ahr, sel-ghai.*

# ft_transcendence — Latin Squares

## Description

**Latin Squares** is a real-time multiplayer Sudoku web application, developed as the final project of the 42 common core (ft_transcendence).

**Goal:** let players register, log in and race each other on the same Sudoku grid in live matches, with fair synchronization, scoring and persistent statistics.

**Overview:** the application is a full-stack web app made of a React frontend served by nginx and five Spring Boot microservices (users, friends, game server, WebSocket, public API / gateway). Each service that stores data has its own PostgreSQL database. Everything runs with Docker Compose and starts with a single command.

### Key features

- Live Sudoku matches: **solo**, **duo** (2 players) or **trio** (3 players), with matchmaking by mode and level
- Three difficulty levels: Easy, Medium, Hard
- **Guest mode:** play solo without an account (nothing is stored)
- Sign up / sign in with username **or** email; session in an HttpOnly cookie (JWT)
- Profile: change username, upload an avatar (default avatar if none), see statistics and rank
- Friends: search users, send / accept / decline requests, remove friends, see who is online
- Real-time chat between friends, with unread counters
- Real-time notifications for friend requests
- Reconnection: a disconnected player has **30 seconds** to come back; a game also resumes after a page reload
- Leaderboard and a ticker of recent winners
- Game journal: your last 5 games, saved in your browser
- Undo / erase on the board, mistakes shown as 3 hearts, progress bar and timer
- Light and dark theme
- 3 languages (English, French, Arabic) with full right-to-left layout for Arabic
- Public REST API (API key + rate limiting) to play guest games and read player statistics
- Privacy Policy and Terms of Service pages

### Game rules

- All players in a match receive the **same Sudoku grid** at the same time.
- A correct value fills the cell and locks it; a wrong value counts as a **mistake** (it is never cancelled, even with undo).
- **3 mistakes** = the player loses and is out of the match.
- The first player to **complete the grid** wins.
- **Forfeit win:** if every other player loses (3 mistakes) or leaves the match, the last player standing **wins**, even if their grid is not complete.
- **Disconnection:** a disconnected player has **30 seconds** to reconnect and resume the match. After that, they are counted as having left.
- **Score:** a completed grid gives `level × 1000` (Easy = 1, Medium = 2, Hard = 3), `+500` with no mistake, and a speed bonus (Easy ≤ 3 min: `+500`, Medium ≤ 6 min: `+1000`, Hard ≤ 10 min: `+2000`). An unfinished grid gives `correct moves − mistakes` (minimum 0). 3 mistakes give 0.
- **Statistics** are saved for registered players at the end of every match (solo matches included): wins, best score, total score and best winning time per level (forfeit wins included). Guest games are never saved.

---

## Instructions

### Prerequisites

Everything is built and run inside Docker, so only these tools are needed on the host:

| Tool | Version |
|------|---------|
| Docker | 24 or newer |
| Docker Compose | v2 (`docker compose`) |
| GNU Make | any (optional, for the shortcuts) |
| Google Chrome | latest stable |

Versions used inside the containers (no local install needed):

| Component | Version |
|-----------|---------|
| Java (JDK) | 17 (user, friends, public API) / 21 (game server, WebSocket) |
| Spring Boot | 4.1 / 4.2 |
| Maven | 3.9 |
| Node.js | 22 (frontend build only) |
| PostgreSQL | 16 (alpine) |
| nginx | alpine |

### Environment configuration

Create a `.env` file at the root of the project from the example:

```bash
cp .env.example .env
```

Then fill in every value:

```env
# PostgreSQL superuser (used by the postgres container and its init script)
POSTGRES_USER=<value>
POSTGRES_PASSWORD=<value>
POSTGRES_DB=<value>

# Key required by the public API
API_KEY=<long random string>

# One database user per service
USER_DB_USER=<value>
USER_DB_PASSWORD=<value>
GAME_DB_USER=<value>
GAME_DB_PASSWORD=<value>
FRIENDS_DB_USER=<value>
FRIENDS_DB_PASSWORD=<value>

# Secret used to sign the JWT (at least 32 characters)
JWT_SECRET=<long random string>
```

`.env` is ignored by Git and must never be committed.

### Installation and execution

```bash
# 1. Clone the repository
git clone <repository_url> ft_transcendence
cd ft_transcendence

# 2. Configure the environment
cp .env.example .env
# edit .env with your values

# 3. Build and launch all services (single command)
make
# or: docker compose up -d --build

# 4. Open the application in Chrome
# https://localhost:4443
# https://(IP of the server):4443
```

- The HTTPS certificate is self-signed and generated during the build: accept the browser warning the first time.
- `http://localhost:8080` redirects to HTTPS.
- Open the site with `https://localhost:4443` on the host computer.
- To play from another computer of the same network, open `https://<host IP>:4443` (find the IP with `hostname -I`, the first address, e.g. `10.12.9.13`). The WebSocket only accepts the origins `localhost` and the local network `10.*`.
- The databases are created automatically on the first start (`dataBase/init.sh`).

### Useful commands

```bash
make down            # stop all services
make clean           # stop and remove orphan containers
make fclean          # stop, remove images and volumes (resets the databases and avatars)
make re              # clean + rebuild
docker logs <service>          # e.g. docker logs game-server
```

### Public API

The public API is documented in [`public-api-service/API.md`](public-api-service/API.md): authentication, rate limiting, the 6 endpoints, errors and `curl` examples.

---

## Architecture

```mermaid
flowchart LR
    B[Browser] -->|HTTPS 4443| N[nginx<br/>frontend container]
    N -->|static files| R[React app]
    N -->|/api/ + API key added by nginx| P[public-api-service<br/>gateway + public API]
    N -->|/public/api/ games, players| P
    N -->|/ws| W[websocket-service]
    P --> U[user-service]
    P --> F[friends-service]
    P --> G[game-server]
    W --> U
    W --> F
    W --> G
    U --> DBU[(user_db)]
    F --> DBF[(friends_db)]
    G --> DBG[(game_db)]
    F -.user exists?.-> U
```

| Service | Responsibility |
|---------|----------------|
| `frontend` (nginx) | Serves the React app over HTTPS, redirects HTTP, and is the **only** container exposed to the outside (ports 8080 and 4443). Routes `/api/`, `/public/api/` and `/ws`. |
| `public-api-service` | **Gateway** for every REST call of the website (`/api/...`) and **public API** for external clients (`/public/api/...`). Checks the API key, the rate limit (300 requests / minute / IP) and the login cookie where needed. |
| `user-service` | Accounts: sign up, sign in, JWT, profile, avatars, user search. Spring Security + BCrypt. |
| `friends-service` | Friend requests and friendships. Checks with `user-service` that a user exists before creating a request. |
| `game-server` | Sudoku engine: grid generation, move validation, mistakes, win/loss, scoring. Games are kept in memory; statistics are saved in `game_db`. |
| `websocket-service` | Real-time layer: authentication of the socket with the cookie, matchmaking, live moves, chat, friends presence, online count, reconnection. |
| `postgres-db` | One PostgreSQL instance with one database and one user per service. |

---

## Team Information

| Login | Name | Role(s) | Responsibilities |
|-------|------|---------|------------------|
| h-el-ahr | Halima El Ahrami | Product Owner, Developer | Defines the features and priorities, develops the WebSocket service and the public API |
| sel-ghai | Salma El Ghaib | Developer | Develops the game server (Sudoku engine, rules, scoring, statistics) |
| moouhida | Mouaad Ouhida | Tech Lead, Developer | Architecture decisions and code reviews; develops the frontend (React UI, i18n, RTL) |
| lasoubai | Lalla Soubai | Projct Manager, Developer | Organizes the work, develops the user service (authentication, profiles, avatars) and the friends service |

---

## Project Management

### Work organization

- The project was split by service, so each member owned one or two services and their part of the frontend.
- The interfaces between services (REST endpoints and WebSocket messages) were agreed on first, so members could work in parallel.
- Each member tested their own service; important changes were reviewed by the Tech Leads before merging.
- Regular meetings were held to sync on progress and blockers.

### Project management tools

- GitHub (repository, commits)
- In person meetings

### Communication channels

- Discord
- WhatsApp
- In person at 42 campus

---

## Technical Stack

### Frontend

- **React** 18.3 — UI library (single-page application)
- **Vite** 6 — build tool
- **Tailwind CSS** 4 — styling, with `rtl:` variants for the right-to-left layout and a dark theme
- **lucide-react** — icons
- Native browser **WebSocket** API for real-time features
- Custom i18n system (`front_end/src/i18n.jsx`) for English, French and Arabic

### Backend

- **Java** 17 / 21 with **Spring Boot** 4
  - Spring Web MVC (REST controllers)
  - Spring Security (user service: BCrypt, JWT filter)
  - Spring WebSocket (WebSocket service)
  - Spring Data JPA / Hibernate (ORM)
  - Jakarta Bean Validation (input validation)
  - Spring scheduling (cleanup of idle games)
- **JJWT** — creation and verification of the JWT
- **RestClient** — REST calls between services
- **springdoc-openapi** annotations on the public API controllers (the Swagger UI is disabled; the API is documented in `API.md`)

### Database

- **System:** PostgreSQL 16
- **Why it was chosen:**
  - The data is relational (users, friendships, statistics) and needs constraints (unique username and email).
  - Reliable and well supported by Spring Data JPA.
  - One PostgreSQL instance with **one database and one user per service** (`user_db`, `friends_db`, `game_db`): each service can only access its own data, which keeps the microservices independent.

### Other significant technologies

- **Docker** / **Docker Compose** — containerization, one command to start everything
- **nginx** — HTTPS, reverse proxy, single entry point
- **OpenSSL** — self-signed TLS certificate generated at build time
- **Maven** — Java build

### Justification of major technical choices

| Choice | Justification |
|--------|---------------|
| Microservices | Each service has one responsibility (users, friends, game, real-time, API), can be developed by a different member, and only shares REST / WebSocket interfaces |
| Spring Boot | Mature framework with built-in security, validation, JPA and WebSocket support |
| React + Vite | Reusable components and fast builds for a real-time UI |
| WebSocket service separated from the game server | The game server stays a simple REST engine; connections, matchmaking, chat, presence and reconnection live in one place |
| Gateway (`public-api-service`) | The website and external clients go through the same checks (API key, rate limit, login, guest-only rules) |
| JWT in an HttpOnly cookie | JavaScript cannot read the token (protection against XSS), and `SameSite=Strict` protects against CSRF |
| nginx as the only exposed container | The backend services cannot be reached from outside the Docker network |
| Games kept in memory | A match lasts minutes and changes on every move; only the final statistics are stored |

---

## Security

- **Passwords and security answers** are hashed with **BCrypt**, never stored in plain text.
- **Session:** JWT (1 hour) in a cookie that is `HttpOnly`, `Secure` and `SameSite=Strict`.
- **Identity always comes from the token**, never from an id sent by the client.
- **Validation on both sides** (frontend and backend) with the same rules: username (max 30 characters, no `@`), email, password (8–72 characters, a letter, a number and a special character), security answer, chat message (max 100 characters), avatar.
- **Avatars:** the type is checked from the file content (PNG / JPEG signature), not from the name or the header the client sends; max 4 MB; file names are random UUIDs; path traversal is blocked; the old avatar is deleted.
- **Public API:** API key, rate limit of 300 requests per minute per IP, only the guest player can play, only the `games` and `players` endpoints are exposed.
- **WebSocket:** the connection is refused without a valid cookie or from an unknown origin.
- **Idle games** are removed from memory after 120 minutes without a move.
- Secrets are only in `.env` (ignored by Git).

---

## Database Schema

There are no foreign keys between databases: each service owns its database, and the link between them is the **user id**, checked through REST calls (for example, `friends-service` asks `user-service` whether a user exists before creating a request).

```mermaid
erDiagram
    USERS ||--o{ FRIENDS : "sends (sender_id)"
    USERS ||--o{ FRIENDS : "receives (receiver_id)"
    USERS ||--o| PLAYERS : "has statistics (player_id = id)"

    USERS {
        bigint id PK
        varchar username UK
        varchar email UK
        varchar password_hash
        varchar question
        varchar secret_answer
        varchar avatar_url
        timestamp created_at
    }
    FRIENDS {
        bigint id PK
        bigint sender_id
        bigint receiver_id
        varchar status
        timestamp created_at
    }
    PLAYERS {
        varchar player_id PK
        bigint wins
        bigint best_score
        bigint cumulative_score
        numeric easy_best_time
        numeric medium_best_time
        numeric hard_best_time
    }
```

### Tables

#### user_db — `users` (user-service)

| Field | Type | Description |
|-------|------|-------------|
| id | bigint | Primary key (identity) |
| username | varchar(255) | Unique; max 30 characters, no `@` (checked by the application) |
| email | varchar(255) | Unique; valid email, max 100 characters |
| password_hash | varchar(255) | BCrypt hash of the password |
| question | varchar(255) | Security question chosen at sign up |
| secret_answer | varchar(255) | BCrypt hash of the answer (trimmed, lower case); kept for a future account-recovery feature |
| avatar_url | varchar(255) | Path of the uploaded avatar; `null` = default avatar |
| created_at | timestamp | Account creation date |

#### friends_db — `friends` (friends-service)

| Field | Type | Description |
|-------|------|-------------|
| id | bigint | Primary key (identity) |
| sender_id | bigint | Id of the user who sent the request |
| receiver_id | bigint | Id of the user who received it |
| status | varchar(255) | `PENDING` (request sent) or `ACCEPTED` (friends) |
| created_at | timestamp | Date of the request |

#### game_db — `players` (game-server)

| Field | Type | Description |
|-------|------|-------------|
| player_id | varchar(255) | Primary key, the user id |
| wins | bigint | Number of won matches |
| best_score | bigint | Best score in one match |
| cumulative_score | bigint | Sum of all match scores |
| easy_best_time / medium_best_time / hard_best_time | numeric(21,0) | Best winning time per level (Java `Duration`) |

### Relationships

- `users` 1 → N `friends` (as sender and as receiver). One row per pair; it becomes a friendship when `status = ACCEPTED`. Declining a request or removing a friend deletes the row.
- `users` 1 → 0..1 `players`. The row is created after the user's first finished match. The guest player (`"0"`) is never stored.
- Not stored in a database: games in progress (memory of `game-server`), chat messages (sent in real time only), and the game journal, language and theme (browser `localStorage`).

---

## Features List

| Feature | Description | Team member(s) |
|---------|-------------|----------------|
| Sign up / sign in / sign out | Account creation with validation, login by username or email, JWT in an HttpOnly cookie | lasoubai |
| Profile | View a profile (avatar, join date, rank, score, friends), change username, upload an avatar (PNG / JPG, max 4 MB) with a default avatar | lasoubai, moouhida |
| User search | Search users by the start of their username | lasoubai, moouhida |
| Friends | Send / accept / decline requests, remove a friend (with confirmation) | lasoubai, moouhida |
| Friend notifications | A new friend request appears in real time | h-el-ahr, moouhida |
| Online status | See which friends are online, and the number of players online | h-el-ahr |
| Chat | Real-time messages between friends (max 100 characters), unread counters | h-el-ahr, moouhida |
| Matchmaking | Queue for solo, duo or trio; players are matched only with others who chose the same mode and the same level | h-el-ahr |
| Sudoku engine | Grid generation for 3 levels, move validation, mistakes, win/loss, scoring, ranking of the match | sel-ghai |
| Live match | Same grid for all players, live progress of every opponent, result card at the end | h-el-ahr, sel-ghai, moouhida |
| Reconnection | 30-second grace period to rejoin a match; a game resumes after a page reload | h-el-ahr |
| One window per user | Opening the app in another window closes the old one, with a message | h-el-ahr, moouhida |
| Guest mode | Play solo without an account; nothing is saved | moouhida, h-el-ahr |
| Board tools | Undo, erase, 3 hearts for mistakes, progress bar, timer | moouhida |
| Statistics & leaderboard | Wins, best score, total score, best time per level, global rank; the leaderboard refreshes after every match | sel-ghai, moouhida |
| Recent winners & journal | Ticker of recent winners; your last 5 games saved in your browser | moouhida |
| Public API | Guest games and player statistics with API key, rate limiting and documentation | h-el-ahr |
| Multi-language | English, French and Arabic, language switcher, all messages translated (including server errors) | moouhida |
| Right-to-left | Full layout mirroring for Arabic | moouhida |
| Theme | Light and dark theme, saved in the browser | moouhida |
| Privacy Policy / Terms of Service | Legal pages accessible from the footer, in 3 languages | moouhida |
| Docker deployment | All services, databases and HTTPS with one command | lasoubai, h-el-ahr |

---

## Modules

| Module | Type | Points | Team member(s) |
|--------|------|--------|----------------|
| Use a framework for both the frontend and backend | Major | 2 | moouhida, all |
| Real-time features using WebSockets | Major | 2 | h-el-ahr |
| Allow users to interact with other users | Major | 2 | lasoubai, h-el-ahr, moouhida |
| Public API with API key, rate limiting and documentation | Major | 2 | h-el-ahr |
| Standard user management and authentication | Major | 2 | lasoubai, moouhida |
| Complete web-based game | Major | 2 | sel-ghai |
| Remote players | Major | 2 | h-el-ahr, sel-ghai |
| Multiplayer game (more than two players) | Major | 2 | h-el-ahr, sel-ghai |
| Backend as microservices | Major | 2 | all |
| Use an ORM for the database | Minor | 1 | lasoubai, sel-ghai |
| Support for multiple languages | Minor | 1 | moouhida |
| Right-to-left (RTL) language support | Minor | 1 | moouhida |
| **Total** | | **21** | |

> Points calculation: Major = 2 pts, Minor = 1 pt. 14 points are mandatory; extra points count as bonus (max 5).

### Use a framework for both the frontend and backend (Major)

- **Justification:** frameworks give structure, security and tested building blocks, so the team could focus on the game.
- **Implementation:** React (with Vite) for the frontend; Spring Boot for the five backend services.
- **Team member(s):** moouhida (frontend), all members (backend services).

### Real-time features using WebSockets (Major)

- **Justification:** a live Sudoku race needs instant updates between players.
- **Implementation:** a dedicated `websocket-service` (Spring WebSocket, endpoint `/ws` behind nginx). The socket is authenticated with the `jwt-token` cookie and the origin is checked. It handles matchmaking (`QUEUE_JOIN` / `QUEUE_LEAVE` → `MATCH_READY`), moves (`game.move` → `game.result` for the player and `game.opponent.move` for the others), the end of the match (`MATCH_FINISHED`, then `leaderboard.updated` for everyone), chat (`chat.message`), friend requests (`friend.request.*`), presence (`friend.status`, `FRIENDS_PRESENCE`) and the online count. A disconnection starts a 30-second timer; reconnecting cancels it and `game.resume` restores the game.
- **Team member(s):** h-el-ahr.

### Allow users to interact with other users (Major)

- **Justification:** a multiplayer game needs a social layer so players can build connections beyond a single match.
- **Implementation:** chat between friends over the WebSocket (only friends can message each other); profile view (username, avatar, join date, statistics, friends); `friends-service` with requests, accept / decline, remove and friends list.
- **Team member(s):** lasoubai (friends service), h-el-ahr (chat and presence), moouhida (UI).

### Public API (Major)

- **Justification:** lets external clients play without the website.
- **Implementation:** `public-api-service` exposed at `/public/api/`, protected by the `X-API-KEY` header, rate limited to 300 requests per minute per IP, with 6 endpoints (`POST`, `GET`, `PUT`, `DELETE`). Only the guest player can play through it. Documented in [`public-api-service/API.md`](public-api-service/API.md). The website uses the same service at `/api/`, where nginx adds the key on the server side; the same rules apply (guest-only play, rate limit, login required for personal data).
- **Team member(s):** h-el-ahr.

### Standard user management and authentication (Major)

- **Justification:** every match, friend and statistic is linked to a user.
- **Implementation:** `user-service` with Spring Security, BCrypt and a JWT in an HttpOnly cookie. Users can update their username, upload an avatar (type checked from the file content, max 4 MB, default avatar otherwise), add friends and see their online status, and open a profile page.
- **Team member(s):** lasoubai, moouhida.

### Complete web-based game (Major)

- **Justification:** Sudoku has well-known, clear rules and can be turned into a fair live race.
- **Implementation:** `game-server` generates the grids for 3 levels, validates each move against the solution, counts mistakes, decides win / loss and computes the scores and the ranking of the match (see [Game rules](#game-rules)). Games live in memory and idle games are removed after 120 minutes; final statistics are stored in `game_db`.
- **Team member(s):** sel-ghai.

### Remote players (Major)

- **Justification:** players must be able to compete from different computers.
- **Implementation:** each player is connected to `websocket-service`; every move goes to `game-server`, and the result is sent back to the player and to the opponents in real time. If a player disconnects, the match waits 30 seconds; if they come back, the match resumes, otherwise they lose.
- **Team member(s):** h-el-ahr, sel-ghai.

### Multiplayer game — more than two players (Major)

- **Justification:** a race between three players is more fun and still fair.
- **Implementation:** the `trio` queue starts a match when 3 players with the same level are waiting. All players get the same grid and the same rules; a player with 3 mistakes is out while the others continue; the match bar shows the live progress of everyone.
- **Team member(s):** h-el-ahr, sel-ghai.

### Backend as microservices (Major)

- **Justification:** independent services with a single responsibility, developed in parallel.
- **Implementation:** 5 Spring Boot services (`user-service`, `friends-service`, `game-server`, `websocket-service`, `public-api-service`), one database per service, REST communication inside the Docker network, nginx as the only public entry point (see [Architecture](#architecture)).
- **Team member(s):** all.

### Use an ORM for the database (Minor)

- **Justification:** maps Java entities to tables and avoids hand-written SQL.
- **Implementation:** Spring Data JPA / Hibernate in `user-service`, `friends-service` and `game-server` (entities `User`, `Friends`, `Player`; repositories with derived queries).
- **Team member(s):** lasoubai, sel-ghai.

### Support for multiple languages (Minor)

- **Justification:** makes the game accessible to more players.
- **Implementation:** an i18n system (`front_end/src/i18n.jsx`) with complete English, French and Arabic translations and a language switcher in the header. Error messages from the servers are mapped to translated messages, so no untranslated text is shown.
- **Team member(s):** moouhida.

### Right-to-left language support (Minor)

- **Justification:** Arabic is read right to left; the whole layout must follow.
- **Implementation:** the page `dir` switches to `rtl` for Arabic and Tailwind `rtl:` variants mirror the layout; the Sudoku grid and the footer stay left to right.
- **Team member(s):** moouhida.

---

## Known limitations

- Chat messages are not saved: they are lost when the page is reloaded.
- There is no password reset and no account deletion in the app (the security answer is stored for a future recovery feature).
- The session lasts 1 hour; after that the user must sign in again.
- The website's guest mode uses `/api/` where nginx adds the API key, so guest games can be created there without a key (with the same guest-only rules and rate limit).

---

## Individual Contributions

### h-el-ahr — Halima El Ahrami

- **Features / modules / components implemented:**
  - WebSocket service: socket authentication, matchmaking (solo / duo / trio), live match updates, chat, friend requests, presence, online count, reconnection
  - Public API service: API key and rate limit filter, guest-only rules, login checks, error handling, documentation (`API.md`)
- **Challenges faced and how they were overcome:**
  - Keeping a match consistent when a player disconnects: solved with a 30-second grace period and a resume of the match.
  - Keeping the public API secure: only the guest player can play, only the game and statistics endpoints are exposed by nginx, and personal data requires a login.

### sel-ghai — Salma El Ghaib

- **Features / modules / components implemented:**
  - Game server: Sudoku grid generation and level detection, move validation, mistakes, win / loss conditions, scoring and ranking
  - Player statistics and leaderboard (`game_db`)
- **Challenges faced and how they were overcome:**
  - Slow grid generation: puzzle creation took too long; I optimized the generation algorithm so games start without noticeable delay.
  - Repeated valid moves counted as a win: resubmitting an already-correct move was counted as progress; such moves are now rejected, so each cell counts once.
  - Invalid requests returned 500: unhandled exceptions are now caught by a @RestControllerAdvice handler that returns a proper 400 (or 404 for unknown resources).

### moouhida — Mouaad Ouhida

- **Features / modules / components implemented:**
  - React frontend: game board, match bar, profile, friends, chat, leaderboard, settings, guest mode, theme
  - i18n (English, French, Arabic) and RTL layout
  - Privacy Policy and Terms of Service pages
- **Challenges faced and how they were overcome:**
  - <to complete by moouhida>

### lasoubai — Lalla Soubai

- **Features / modules / components implemented:**
  - User service: sign up, sign in by username or email, JWT, profile, avatar upload, user search
  - Friends service: friend requests and friends list
- **Challenges faced and how they were overcome:**
  - Signing in by username or email: a user could enter either one, so login now checks both fields, which are unique and stored in lowercase to avoid  duplicates.
  - Avatar uploads: I check the file type and size, and save each file with a random name so files never overwrite each other.
  - Friend requests: I block bad requests, like sending a request twice, sending one to yourself, or sending one to someone who is already your friend.

---

## Resources

### References

- Spring Boot documentation — https://docs.spring.io/spring-boot/
- Spring Security documentation — https://docs.spring.io/spring-security/reference/
- Spring WebSocket documentation — https://docs.spring.io/spring-framework/reference/web/websocket.html
- Spring Data JPA documentation — https://docs.spring.io/spring-data/jpa/reference/
- React documentation — https://react.dev/
- Vite documentation — https://vite.dev/guide/
- Tailwind CSS documentation — https://tailwindcss.com/docs
- PostgreSQL documentation — https://www.postgresql.org/docs/
- Docker documentation — https://docs.docker.com/
- nginx documentation — https://nginx.org/en/docs/
- MDN — WebSocket API — https://developer.mozilla.org/en-US/docs/Web/API/WebSocket
- JWT introduction — https://jwt.io/introduction
- OWASP Cheat Sheet Series — https://cheatsheetseries.owasp.org/

### Use of AI

| Task | Part of the project | Tool used |
|------|---------------------|-----------|
| Explaining concepts (JWT, Spring Security filters, WebSocket, microservices, i18n) | Whole project | Claude |
| Documentation drafting | `README.md`, `public-api-service/API.md`, Privacy Policy and Terms texts | Claude |
| Writing tests | Unit and integration tests (e.g. game server, services, endpoints) | Claude |

> All code changes were written by the team members. All AI-generated content was reviewed, understood and validated by the team.