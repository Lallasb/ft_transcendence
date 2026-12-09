*This project has been created as part of the 42 curriculum by moouhida, lasoubai, h-el-ahr, sel-ghai.*

# ft_transcendence — <Latin Squares>

## Description

**<Latin Squares>** is a real-time multiplayer Sudoku web application developed as the final project of the 42 common core (ft_transcendence).

**Goal:** let players register, log in, and compete against each other in live Sudoku matches, with fair synchronization, scoring, and persistent statistics.

**Overview:** The application is a full-stack web app built as a set of microservices (authentication/users, game server, WebSocket service, frontend), each with its own database, orchestrated with Docker Compose.

### Key features

- Multiplayer Sudoku matches (2 or 3 simultaneous players per game)
- Authentication and user management
- Real-time communication through WebSockets
- Game server handling rules, validation, game state, rooms, and scoring
- Player statistics (best time per level, best score, cumulative score)
- Guest play over the public API
- <Feature to add>
- <Feature to add>

---

## Instructions

### Prerequisites

| Tool | Version |
|------|---------|
| Docker | <version> |
| Docker Compose | <version> |
| Java (JDK) | 21 |
| Maven | <version> |
| Node.js | <version> |
| PostgreSQL | <version> (provided through Docker) |
| <Other> | <version> |

### Environment configuration

Create a `.env` file at the root of the project (a `.env.example` is provided):

```env
# Database
POSTGRES_USER=<value>
POSTGRES_PASSWORD=<value>
GAME_DB_USER=<value>
GAME_DB_PASSWORD=<value>
AUTH_DB_USER=<value>
AUTH_DB_PASSWORD=<value>

# Services
GAME_SERVER_PORT=<value>
AUTH_SERVICE_PORT=<value>
WEBSOCKET_SERVICE_PORT=<value>
FRONTEND_PORT=<value>

# Security
JWT_SECRET=<value>
<OTHER_VARIABLE>=<value>
```

### Installation and execution

```bash
# 1. Clone the repository
git clone <repository_url>
cd <repository_name>

# 2. Configure the environment
cp .env.example .env
# edit .env with your values

# 3. Build and launch all services
docker compose up --build

# 4. Open the application
https://localhost:8080
```

### Useful commands

```bash
make down            # stop all services
make fclean          # stop and remove volumes (resets databases)
docker logs <service>
```

<Add any additional step: seed data, running tests, certificates, etc.>

---

## Team Information

| Login | Name | Role(s) | Responsibilities |
|-------|------|---------|------------------|
| <login1> | <Full name> | <PO / PM / Tech Lead / Developer> | <Brief description> |
| <login2> | <Full name> | <Role(s)> | <Brief description> |
| <login3> | <Full name> | <Role(s)> | <Brief description> |
| sel-ghai | Salma EL GHAIB | Developer | <Brief description> |

---

## Project Management

### Work organization

<Describe how tasks were distributed, sprint/iteration length, meeting frequency, code review process, etc.>

### Project management tools

- <GitHub Issues / GitHub Projects / Trello / Notion / ...>

### Communication channels

- <Discord / WhatsApp / In person / ...>

---

## Technical Stack

### Frontend

- <Framework / library> — <version>
- <Other frontend technologies>

### Backend

- <Framework / language> — <version>
- <Other backend technologies>

### Database

- **System:** <PostgreSQL / other>
- **Why it was chosen:** <Justification>

### Other significant technologies and libraries

- <Docker / Docker Compose>
- <WebSocket library>
- <Other>

### Justification of major technical choices

| Choice | Justification |
|--------|---------------|
| <Technology> | <Why> |
| <Technology> | <Why> |

---

## Database Schema

<Insert a diagram (ER diagram image, dbdiagram.io, Mermaid, etc.) or a textual description of the structure.>

```mermaid
erDiagram
    <TABLE_A> ||--o{ <TABLE_B> : <relationship>
```

### Tables / collections

#### <service>_db — `<table_name>`

| Field | Type | Description |
|-------|------|-------------|
| <id> | <type> | <Primary key> |
| <field> | <type> | <Description> |

#### <service>_db — `<table_name>`

| Field | Type | Description |
|-------|------|-------------|
| <field> | <type> | <Description> |

### Relationships

- <Table A> → <Table B>: <type of relationship and how it is maintained across services>

---

## Features List

| Feature | Description | Team member(s) |
|---------|-------------|----------------|
| <Feature name> | <Brief description of its functionality> | <login(s)> |
| <Feature name> | <Brief description> | <login(s)> |
| <Feature name> | <Brief description> | <login(s)> |

---

## Modules

| Module | Type (Major / Minor) | Points | Team member(s) |
|--------|----------------------|--------|----------------|
| <Module name> | Major | 2 | <login(s)> |
| <Module name> | Minor | 1 | <login(s)> |
| **Total** | | **<total>** | |

> Points calculation: Major = 2 pts, Minor = 1 pt.

### <Module name> (Major / Minor)

- **Justification:** <Why this module was chosen. For a custom "Module of choice", explain its value and why it qualifies.>
- **Implementation:** <How it was implemented.>
- **Team member(s):** <login(s)>

### <Module name> (Major / Minor)

- **Justification:** <...>
- **Implementation:** <...>
- **Team member(s):** <login(s)>

---

## Individual Contributions

### <login1> — <Full name>

- **Features / modules / components implemented:**
  - <...>
- **Challenges faced and how they were overcome:**
  - <...>

### <login2> — <Full name>

- **Features / modules / components implemented:**
  - <...>
- **Challenges faced and how they were overcome:**
  - <...>

### <login3> — <Full name>

- **Features / modules / components implemented:**
  - <...>
- **Challenges faced and how they were overcome:**
  - <...>

### <login4> — <Full name>

- **Features / modules / components implemented:**
  - <...>
- **Challenges faced and how they were overcome:**
  - <...>

---

## Resources

### References

- <Spring Boot documentation — https://docs.spring.io/spring-boot/>
- <Next.js documentation — https://nextjs.org/docs>
- <PostgreSQL documentation — https://www.postgresql.org/docs/>
- <Docker documentation — https://docs.docker.com/>
- <WebSocket / STOMP documentation>
- <Sudoku generation / solving algorithm articles>
- <Other article or tutorial>

### Use of AI

| Task | Part of the project | Tool used |
|------|---------------------|-----------|
| <e.g. Explaining concepts, debugging, documentation drafting> | <Component> | <Tool> |
| <Task> | <Component> | <Tool> |

> All AI-generated content was reviewed, understood, and validated by the team members.
