# SUKO Frontend

## Backend integration

The frontend uses `VITE_API_URL` as the backend base URL and defaults to `/api`.
For local development, create a `.env.local` file such as:

```bash
VITE_API_URL=http://localhost:3000/api
```

The API client is [src/api/client.js](./src/api/client.js). Every request and
response status is logged to the browser console with an `[API request]` or
`[API response]` prefix. Passwords are redacted from request logs.

Expected REST endpoints:

| Method | Route | Purpose |
| --- | --- | --- |
| POST | `/auth/login` | Sign in with `username`, `password` |
| POST | `/auth/register` | Create an account with `username`, `email`, `password` |
| GET | `/users/me` | Restore the current authenticated user |
| GET | `/puzzles?difficulty={difficulty}` | Return `{ puzzle, solution }` |
| POST | `/matches` | Create a match; accepts `puzzleDifficulty` and optional `friendUsername` |
| GET | `/matches/:id` | Return match status and opponent progress |
| POST | `/matches/:id/moves` | Save a move with `row`, `column`, and `value` |
| GET | `/chat/messages` | Return lobby messages |
| POST | `/chat/messages` | Send a message with `text` |
| GET | `/leaderboard` | Return leaderboard players |
| GET | `/friends` | Return the current user's friends |
| POST | `/friends/requests` | Send a request with `username` |

Authentication responses must include a `token` (or `accessToken`) and a
`user` object. Protected requests send that token as a Bearer token.

## Development

```bash
npm install
npm run dev
```

The remaining sections below are the standard Vite documentation.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
