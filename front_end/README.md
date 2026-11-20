## Completed frontend work

- Sudoku board with highlights, pencil notes, undo, restart, pause, timer, and progress controls.
- Responsive layout with dark mode and English, French, and Arabic language options.
- Simulated messages, friend requests, friend challenges, and multiplayer match flows.
- Authentication form UI placeholder, plus profile and settings views.
- Tournament page with trending players, rankings, standings, and player profiles.
- Journal and local progress statistics for completed games.
- Readable component and hook formatting with consistent naming and spacing.

## Current limitations

- Authentication, OAuth, puzzles, friends, messages, challenges, and matches are frontend-only.
- Sign-in and sign-up forms are visual placeholders and do not submit data.
- Journal, statistics, and preferences are stored only in the browser.
- French and Arabic currently cover the shared interface strings only.
- Automated linting, type checking, and component tests are not configured.

## Frontend development

Run Vite from this directory for hot reload while editing:

```bash
npm run dev
```

Open `http://localhost:5173`. The Docker Compose frontend uses a production Nginx
build on port `8081`, so it must be rebuilt to include source changes.
