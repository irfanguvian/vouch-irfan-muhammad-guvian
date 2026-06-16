# CLAUDE.md — Tic-Tac-Toe Fullstack (root)

pnpm monorepo: human vs computer tic-tac-toe with selectable difficulty. Vue 3 frontend, Express backend, MongoDB, shared TypeScript package as the single source of types and game logic.

## Layout

```
packages/shared/   @ttt/shared  — types + game engine + minimax (imported by both apps)
backend/           @ttt/backend — Express + Mongoose REST API
frontend/          @ttt/frontend — Vue 3 + Vite SPA
docker-compose.yml — MongoDB (mongo:7) only
```

Workspaces declared in `pnpm-workspace.yaml`: `packages/*`, `backend`, `frontend`. Both apps depend on `@ttt/shared` via `workspace:*`.

## Commands (run from root)

```bash
pnpm install              # link all workspaces
docker compose up -d      # start MongoDB on :27017
pnpm dev                  # backend :3000 + frontend :5173 (concurrently)
pnpm build                # build order: shared -> backend -> frontend
pnpm test                 # all workspace tests (currently @ttt/shared only)
```

`pnpm build` MUST build `@ttt/shared` first — backend and frontend import its compiled `dist/`.

## Conventions (consistent across all packages)

- Human = `'X'`, computer/AI = `'O'`.
- Game logic and minimax live ONLY in `@ttt/shared`. Do not duplicate board/win/minimax logic in apps — import it.
- All API request/response shapes are DTO types exported from `@ttt/shared`. Backend and frontend both import them; never define an endpoint shape in only one place.
- Leaderboard sorts ascending by `durationMs` (fastest first). Brief said "desc" but fastest = lowest time = ascending. Leaderboards are **separated by difficulty** (`?difficulty=easy|medium|hard`).
- **Difficulty** (`Difficulty` type in `@ttt/shared`): `easy` = random move, `medium` = 50% optimal / 50% random, `hard` = unbeatable minimax. The user picks it at start; it's stored on the session at `/api/player_assign` and read back (server-trusted) at `/api/finish`. AI move selection uses `chooseMove(board, ai, difficulty)`; `bestMove` is the unbeatable `hard` path.
- A Score is saved **only when the human wins** (`result === 'win'`). Draws and losses save nothing. The `hard` leaderboard is therefore empty by design (the unbeatable AI can't be beaten).

## Architecture notes

- **Game authority: client computes, server saves.** Frontend runs the board + minimax via `@ttt/shared`; backend stores the session and final score.
- **Timer is server-authoritative**: `startedAt` set at `/api/player_assign`, `finishedAt` at `/api/finish`, server computes `durationMs`.
- **Anti-cheat ON**: `/api/finish` recomputes the outcome from the submitted board via shared `getWinner`/`evaluateOutcome` and rejects (400) on result mismatch or a non-terminal board.
- No `/api/computer_turn` endpoint — the computer move is computed client-side.

## Env

Copy `.env.example`. Keys: `MONGO_URI` (default `mongodb://localhost:27017/tictactoe`), `PORT` (3000), `VITE_API_BASE`.

TypeScript everywhere, strict mode (`tsconfig.base.json`). Package manager: pnpm.
