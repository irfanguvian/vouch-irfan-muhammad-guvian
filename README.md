# Tic-Tac-Toe Fullstack

A fullstack tic-tac-toe game: one human player versus an **unbeatable** computer
opponent (minimax). The human always plays `X` and moves first; the computer
plays `O`. Game results are recorded on a leaderboard ranked by fastest time.

## Stack

- **Frontend:** Vue 3 + Vite + TypeScript
- **Backend:** Express + Mongoose + TypeScript
- **Database:** MongoDB (run via Docker Compose)
- **Shared:** `@ttt/shared` — single source of game types, the game engine, and
  the minimax AI, consumed by both frontend and backend
- **Tooling:** pnpm workspaces (monorepo)

## Monorepo layout

```
vouch-code-test/
  pnpm-workspace.yaml          # workspaces: packages/*, backend, frontend
  package.json                 # root scripts (dev, build, test)
  tsconfig.base.json           # shared compiler options
  docker-compose.yml           # mongo:7 service
  .env.example
  packages/
    shared/                    # @ttt/shared — types + engine + minimax (+ vitest)
  backend/                     # @ttt/backend — Express + Mongoose API
  frontend/                    # @ttt/frontend — Vue 3 + Vite UI
```

`frontend` and `backend` depend on `@ttt/shared` via `workspace:*`.

## Setup

Requires Node.js 18+, [pnpm](https://pnpm.io/) 9+, and Docker.

```bash
# 1. Install all workspace dependencies
pnpm install

# 2. Start MongoDB
docker-compose up -d

# 3. (optional) configure env — defaults work out of the box
cp .env.example .env

# 4. Run backend + frontend together (dev mode)
pnpm dev
```

- Backend: http://localhost:3000
- Frontend: http://localhost:5173 (Vite dev server, proxies `/api` → backend)

### Environment variables

| Variable        | Default                                    | Used by  | Purpose                          |
|-----------------|--------------------------------------------|----------|----------------------------------|
| `MONGO_URI`     | `mongodb://localhost:27017/tictactoe`      | backend  | MongoDB connection string        |
| `PORT`          | `3000`                                      | backend  | Backend HTTP port                |
| `VITE_API_BASE` | `http://localhost:3000`                     | frontend | Backend base URL (dev uses proxy)|

## API

All endpoints are JSON under `/api`. Request/response types are defined in
`@ttt/shared`.

| Method | Path                  | Body                              | Returns                                                        |
|--------|-----------------------|-----------------------------------|---------------------------------------------------------------|
| POST   | `/api/player_assign`  | `{ name }`                        | `{ sessionId, startedAt }` — creates an active session; server starts the clock |
| POST   | `/api/player_turn`    | `{ sessionId, index, board }`     | `{ ok }` — persists the human move to the session (audit)     |
| POST   | `/api/finish`         | `{ sessionId, result, board }`    | `{ durationMs, saved }` — sets `finishedAt`, computes `durationMs`, saves a Score when not a loss |
| GET    | `/api/leaderboard`    | —                                 | `{ entries: [{ username, timeMs }] }` — sorted ascending, max 20 |
| GET    | `/api/health`         | —                                 | `{ ok: true }`                                                |

## Design notes

### Leaderboard sorts ascending (fastest first)

The brief states "desc by time", but the goal is the **fastest** completion, and
fastest = lowest milliseconds. The leaderboard therefore sorts **ascending**
(fastest games first), limited to 20 entries. This is an intentional resolution
of that wording.

### Unbeatable AI ⇒ leaderboard tracks fastest draws

The computer uses full minimax and never loses, so a human can at best draw. The
leaderboard records games the human did **not lose** (a draw, or a win in the
unlikely event of an AI bug), ranked by fastest time. In practice it tracks the
fastest draws.

### Server-side timing

The server timestamps `startedAt` at `player_assign` and `finishedAt` at
`finish`, and computes `durationMs` itself. The client owns board logic and the
minimax move; `player_turn` only persists move history for audit.

### Anti-cheat re-validation in `/finish`

Because the client computes the game result, `/finish` re-validates it
server-side: it recomputes the true outcome from the submitted `board` using the
shared `evaluateOutcome` (human = `X`). If the client-claimed `result` does not
match the recomputed outcome — or the board is not in a terminal state — the
request is rejected with `400`. Only validated, non-loss results are saved to the
leaderboard.

## Scripts

| Command       | Effect                                                              |
|---------------|--------------------------------------------------------------------|
| `pnpm dev`    | Runs backend (`tsx watch`) and frontend (`vite`) concurrently      |
| `pnpm build`  | Builds shared → backend → frontend                                 |
| `pnpm test`   | Runs all workspace tests                                           |
| `pnpm -r build` | Builds every workspace                                            |
| `pnpm --filter @ttt/shared test` | Runs the engine + minimax unit tests           |

## Verification

```bash
pnpm install                       # resolves all 4 workspace projects
pnpm -r build                      # zero TypeScript errors across shared/backend/frontend
pnpm --filter @ttt/shared test     # engine + minimax tests (minimax never loses)
```
