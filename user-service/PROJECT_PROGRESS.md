# Project Progress Tracker

## Scope and Audit Summary
This tracker covers the responsibilities assigned to the Java Spring Boot + PostgreSQL workstream only.

Date of audit: 2026-11-01
Status: Audit completed. Project is in early stage; authentication and database responsibilities are mostly incomplete or prototype-only.

Overall progress: 18%

---

## 1) Responsibility Checklist

### A. Authentication Service

#### A1. User Registration
- Status: [~] IN PROGRESS
- Priority: Critical
- Estimated time: 1 day
- Relevant files:
  - authontication/src/main/java/sudoku/demo/TestAuthController.java
  - user-service/src/main/java/suduko/user_service/entity/User.java
- Notes:
  - Prototype registration exists in memory only.
  - It stores plain text password in a `ConcurrentHashMap`.
  - No real repository-backed registration flow exists.
- Remaining work:
  - Replace in-memory storage with DB-backed registration.
  - Validate duplicate email/username.
  - Return correct HTTP error codes.

#### A2. User Login
- Status: [~] IN PROGRESS
- Priority: Critical
- Estimated time: 1 day
- Relevant files:
  - authontication/src/main/java/sudoku/demo/TestAuthController.java
- Notes:
  - Login exists as a mock endpoint.
  - It compares raw password values directly.
  - No JWT generation or validation is implemented.
- Remaining work:
  - Use hashed password verification.
  - Issue JWT after successful authentication.

#### A3. Secure Password Hashing and Storage
- Status: [ ] NOT STARTED
- Priority: Critical
- Estimated time: 0.5 day
- Relevant files:
  - authontication/src/main/java/sudoku/demo/TestAuthController.java
  - user-service/src/main/java/suduko/user_service/entity/User.java
- Notes:
  - No BCrypt/Argon2 password encoder found in codebase.
  - No `PasswordEncoder` bean detected.
- Remaining work:
  - Add BCrypt/Argon2 encoder.
  - Store only hashed passwords.

#### A4. JWT Authentication
- Status: [ ] NOT STARTED
- Priority: Critical
- Estimated time: 1.5 days
- Relevant files:
  - None currently implementing JWT.
- Notes:
  - Fake token generation exists: "Bearer test-token-" + email.
  - This is not a valid JWT.
- Remaining work:
  - Add JWT generation and validation.
  - Add expiration and claims.
  - Add filter chain for secured endpoints.

#### A5. Authentication and Authorization
- Status: [ ] NOT STARTED
- Priority: Critical
- Estimated time: 1 day
- Relevant files:
  - No Spring Security configuration found.
- Notes:
  - No `SecurityFilterChain`, `AuthenticationManager`, or `UserDetailsService` detected.
- Remaining work:
  - Add Spring Security config.
  - Protect endpoints.
  - Enforce role-based or identity-based access control.

#### A6. User-related Database Operations
- Status: [~] IN PROGRESS
- Priority: High
- Estimated time: 1 day
- Relevant files:
  - user-service/src/main/java/suduko/user_service/entity/User.java
  - user-service/src/main/java/suduko/user_service/repository/Repositry.java
  - user-service/src/main/resources/db/megration/V1__creat_user_table.sql
- Notes:
  - User entity and migration exist.
  - Repository is broken and package names are inconsistent.
- Remaining work:
  - Fix package names.
  - Correct entity annotations.
  - Add service and repository behavior.

#### A7. Authentication Service Integration and Testing
- Status: [ ] NOT STARTED
- Priority: High
- Estimated time: 1 day
- Relevant files:
  - authontication/src/test/java/suduku/demo/DemoApplicationTests.java
  - game-service/src/test/java/suduku/demo/DemoApplicationTests.java
  - public-api-service/src/test/java/suduku/demo/DemoApplicationTests.java
- Notes:
  - Only context-load smoke tests exist.
  - No auth or DB integration tests are implemented.
- Remaining work:
  - Build registration/login tests.
  - Add DB and JWT validation tests.

### B. PostgreSQL Database Management

#### B1. Database Schema Design
- Status: [~] IN PROGRESS
- Priority: High
- Estimated time: 1 day
- Relevant files:
  - user-service/src/main/resources/db/megration/V1__creat_user_table.sql
  - game-service/src/main/java/sudoku/demo/Game.java
- Notes:
  - A basic users table exists.
  - Game entity is persisted via Hibernate.
  - No unifying auth schema or role model is defined.
- Remaining work:
  - Finalize users and auth related tables.
  - Add constraints and roles model if required.

#### B2. Primary Keys, Foreign Keys, Constraints, and Indexes
- Status: [ ] NOT STARTED
- Priority: High
- Estimated time: 0.5 day
- Relevant files:
  - user-service/src/main/resources/db/megration/V1__creat_user_table.sql
- Notes:
  - PK exists for users table.
  - No strong auth-related indexes or relationship model is yet defined.
- Remaining work:
  - Add proper indexes.
  - Add foreign keys if additional tables are added.

#### B3. Database Migrations and Integrity
- Status: [~] IN PROGRESS
- Priority: High
- Estimated time: 0.5 day
- Relevant files:
  - user-service/src/main/resources/db/megration/V1__creat_user_table.sql
  - user-service/src/main/resources/db/megration/V2__user.sql
- Notes:
  - Migration file exists, but V2 is empty.
  - Path contains typo `megration`.
  - No real migration strategy is validated.
- Remaining work:
  - Correct migration naming and folder structure.
  - Add verified migration files.

#### B4. Database Backups and Restore
- Status: [ ] NOT STARTED
- Priority: High
- Estimated time: 0.5 day
- Relevant files:
  - none found
- Notes:
  - No backup scripts or restore scripts found in repo.
- Remaining work:
  - Add DB dump and restore script.
  - Document backup policy.

#### B5. Coordination With Halima and Salma
- Status: [ ] NOT STARTED
- Priority: Medium
- Estimated time: 0.25 day
- Relevant files:
  - none found
- Notes:
  - Need confirmation of DB ownership and migration responsibilities.
- Remaining work:
  - Align ownership and schema decisions.

### C. Security and Operational Hardening

#### C1. Password Hashing Standards
- Status: [ ] NOT STARTED
- Priority: Critical
- Estimated time: 0.5 day
- Relevant files:
  - none found
- Notes:
  - No BCrypt or Argon2 usage detected.
- Remaining work:
  - Add secure hashing standard and enforce it.

#### C2. JWT Secret and Expiration Handling
- Status: [ ] NOT STARTED
- Priority: Critical
- Estimated time: 0.5 day
- Relevant files:
  - none found
- Notes:
  - No secret management or signing implementation found.
- Remaining work:
  - Create secure secret configuration.
  - Set expiration and validation rules.

#### C3. Secret Management
- Status: [!] NEEDS FIX
- Priority: Critical
- Estimated time: 0.25 day
- Relevant files:
  - .env
  - .gitignore
- Notes:
  - `.env` contains credentials and API key.
  - `.gitignore` is empty.
  - This is a security risk.
- Remaining work:
  - Ensure `.env` is excluded from repository.
  - Use environment variables securely.

#### C4. Input Validation and Duplicate Handling
- Status: [ ] NOT STARTED
- Priority: High
- Estimated time: 0.5 day
- Relevant files:
  - authontication/src/main/java/sudoku/demo/TestAuthController.java
- Notes:
  - In-memory registration checks duplicate email but not robustly.
- Remaining work:
  - Add validation for username/email/password.
  - Add repository-level duplicate checks.

#### C5. SQL Injection and Data Integrity Risks
- Status: [~] IN PROGRESS
- Priority: High
- Estimated time: 0.5 day
- Relevant files:
  - game-service/src/main/java/sudoku/demo/InternalGameController.java
  - game-service/src/main/java/sudoku/demo/Game.java
- Notes:
  - JPA reduces SQL injection risk, but validation and DB constraints still need review.
- Remaining work:
  - Confirm constraints and safe query patterns.

### D. Integration and Environment

#### D1. Docker and Service Wiring
- Status: [~] IN PROGRESS
- Priority: High
- Estimated time: 1 day
- Relevant files:
  - docker-compose.yml
  - user-service/Dockerfile
  - game-service/Dockerfile
  - public-api-service/Dockerfile
- Notes:
  - Stack is partially defined.
  - User-service Dockerfile is not functioning properly.
- Remaining work:
  - Repair service startup and configuration.

#### D2. Frontend Integration
- Status: [ ] NOT STARTED
- Priority: Medium
- Estimated time: 1 day
- Relevant files:
  - FrontEnd/src/App.jsx
  - FrontEnd/src/api/games.js
- Notes:
  - Frontend is state-driven and not connected to a real auth flow.
- Remaining work:
  - Add registration/login integration.
  - Add token persistence and protected UI states.

---

## 2) Current Verified Findings

### COMPLETED / VERIFIED
- Multi-service Spring Boot structure exists.
- Postgres container is configured in Docker Compose.
- JPA game persistence exists and works at a basic level.
- Public API proxy layer exists with API-key validation.
- WebSocket config exists for real-time events.

### PARTIALLY COMPLETED
- Authentication mock exists but is not secure.
- User-service scaffolding exists but is broken.
- Schema migration exists but is incomplete and misnamed.
- Docker stack exists but is incomplete.

### MISSING
- Real Spring Security config.
- JWT generation/validation.
- BCrypt or Argon2 password hashing.
- Proper user registration and login via repository/service.
- Production-safe migration strategy.
- Backup scripts.
- Authorization checks.
- Secure secret management.

### BUGS / SECURITY ISSUES
- Passwords are stored in plaintext in memory.
- `test-token-...` is not a valid JWT.
- Package names mismatch and cause compile errors.
- User-service repository/entity imports are invalid.
- `.env` is exposed in repo and `.gitignore` is empty.
- `ddl-auto=update` is not production-safe.

### NEEDS INTEGRATION
- Frontend auth flow.
- DB ownership and migration coordination with Halima and Salma.
- User-service integration with Docker stack.

---

## 3) Overall Progress Percentage Calculation

Completed / meaningful tasks:
- Multi-service structure: 1
- Postgres infrastructure: 1
- JPA game persistence: 1
- Public API proxy: 1
- WebSocket infra: 1
- Authentication mock: 0.5
- User-service scaffold: 0.5
- Migration prototype: 0.5
- Docker stack partially working: 0.5

Approximate weighted completion: 18%

This is intentionally conservative because critical authentication and database pieces are still missing or unsafe.

---

## 4) 7-Day Implementation Plan

### Day 1 — Stabilize project and fix compile blockers
- Main objective: ensure project structure and package names are coherent.
- Tasks:
  1. Fix package name mismatches in authontication and user-service.
  2. Repair invalid imports in user entity and repository.
  3. Verify compile status for each Spring Boot module.
  4. Agree on single auth module ownership.
- Files:
  - authontication/src/main/java/sudoku/demo/TestAuthController.java
  - authontication/src/main/java/sudoku/demo/TestProfileController.java
  - user-service/src/main/java/suduko/user_service/entity/User.java
  - user-service/src/main/java/suduko/user_service/repository/Repositry.java
- Deliverables:
  - Clean compile of service modules.
- Validation:
  - Maven compile or IDE project health check.
- Definition of Done:
  - no package mismatch errors and all core Java files compile.

### Day 2 — Database schema and migration foundation
- Main objective: define productive PostgreSQL schema for auth.
- Tasks:
  1. Finalize auth user table design.
  2. Add indexes and constraints.
  3. Correct migration naming and folder spelling.
  4. Review DB model with team.
- Files:
  - user-service/src/main/resources/db/megration/V1__creat_user_table.sql
  - user-service/src/main/resources/db/megration/V2__user.sql
- Deliverables:
  - stable migration baseline.
- Validation:
  - fresh DB startup and migration check.
- Definition of Done:
  - schema stable and consistent.

### Day 3 — User service foundation
- Main objective: get a working repository/service layer for user data.
- Tasks:
  1. Fix entity and repository.
  2. Create service layer for user CRUD.
  3. Add DTOs for registration and login request.
  4. Add validation for username/email/password.
- Files:
  - user-service/src/main/java/suduko/user_service/entity/User.java
  - user-service/src/main/java/suduko/user_service/repository/Repositry.java
  - user-service/src/main/java/suduko/user_service/controller/UserController.java
- Deliverables:
  - user repository/service working.
- Validation:
  - repository save/find tests.
- Definition of Done:
  - users can be created and read from storage.

### Day 4 — Registration and password hashing
- Main objective: secure user registration.
- Tasks:
  1. Add BCrypt or Argon2 encoder.
  2. Replace plaintext password storage.
  3. Add duplicate check for username/email.
  4. Implement proper registration endpoint.
- Files:
  - authontication/src/main/java/sudoku/demo/TestAuthController.java
  - user-service/src/main/java/suduko/user_service/entity/User.java
- Deliverables:
  - email/username registration API with hashed passwords.
- Validation:
  - test duplicate and valid registration flows.
- Definition of Done:
  - no plaintext passwords persist.

### Day 5 — JWT authentication and security layer
- Main objective: secure login and protect routes.
- Tasks:
  1. Add JWT generation.
  2. Add expiration and signature validation.
  3. Add Spring Security config.
  4. Add authentication filter.
- Deliverables:
  - valid JWT-based authentication.
- Validation:
  - valid token accepted, expired or invalid token rejected.
- Definition of Done:
  - protected endpoints require token.

### Day 6 — Authorization and API hardening
- Main objective: control user access and expose clean responses.
- Tasks:
  1. Add authorization rules.
  2. Add exception handling.
  3. Standardize error messages and statuses.
  4. Validate duplicate user input and auth payloads.
- Deliverables:
  - consistent auth API behavior.
- Validation:
  - authorized and unauthorized flow checks.
- Definition of Done:
  - clean auth contract and proper errors.

### Day 7 — Docker, backups, and smoke test
- Main objective: make setup reliable and reproducible.
- Tasks:
  1. Fix user-service Dockerfile and container wiring.
  2. Add env secret handling and .gitignore corrections.
  3. Write backup/restore scripts.
  4. Run end-to-end smoke tests.
- Files:
  - docker-compose.yml
  - user-service/Dockerfile
  - .env
  - .gitignore
- Deliverables:
  - working local stack and backup process.
- Validation:
  - DB and auth integration smoke tests.
- Definition of Done:
  - stack boots successfully and auth flow works end-to-end.

---

## 5) Files to Review / Modify Later

- authontication/src/main/java/sudoku/demo/TestAuthController.java
- authontication/src/main/java/sudoku/demo/TestProfileController.java
- user-service/src/main/java/suduko/user_service/entity/User.java
- user-service/src/main/java/suduko/user_service/repository/Repositry.java
- user-service/src/main/java/suduko/user_service/controller/UserController.java
- user-service/src/main/resources/db/megration/V1__creat_user_table.sql
- user-service/src/main/resources/db/megration/V2__user.sql
- docker-compose.yml
- .env
- .gitignore

---

## 6) Testing Checklist

- [ ] project compiles without package mismatch errors
- [ ] user-service entity executes without broken imports
- [ ] DB migration runs on empty Postgres instance
- [ ] registration saves hashed password
- [ ] duplicate email rejected
- [ ] duplicate username rejected
- [ ] login verifies hashed password
- [ ] JWT token generation works
- [ ] expired token rejected
- [ ] unauthorized routes blocked
- [ ] backup script executes successfully
- [ ] Docker stack boots end-to-end

---

## 7) Questions for Halima and Salma

1. Which exact user model is mandatory for the first version: username-only, email + username, or role-based user accounts?
2. Who owns the final database schema approval and migration review?
3. Is the authentication service expected to be autonomous or should it share its database with other services?
4. Do we need refresh tokens in the first sprint, or is a single access token enough?
5. What frontend auth flows must be supported immediately: registration, login, logout, profile update?

---

## 8) Daily Progress Log Template

### Today
- Completed tasks:
  - none yet
- Remaining tasks:
  - review project structure
  - repair auth and user-service blockers
- Completion percentage:
  - 18%
- Next task:
  - fix package mismatches and broken user-service compile errors

### End of Session Guidance
- Verify before marking any task done.
- Only update this file.
- Do not modify source code or configuration during the audit process.
- If a task is unverified, leave it as [ ] or [~].
