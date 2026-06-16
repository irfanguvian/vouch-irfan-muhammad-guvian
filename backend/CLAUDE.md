# CLAUDE.md — @ttt/backend

Express + Mongoose REST API. ESM TypeScript. Stores game sessions and scores; the frontend owns game logic, so this layer mainly persists and validates.

## Commands

```bash
pnpm --filter @ttt/backend dev    # tsx watch src/index.ts
pnpm --filter @ttt/backend build  # tsc -> dist/
pnpm --filter @ttt/backend start  # node dist/index.js
```

Requires MongoDB running (`docker compose up -d` from root) and `@ttt/shared` built.

## Source

- `src/index.ts` — Express app: CORS (origin `http://localhost:5173`), `express.json`, routes mounted under `/api`, DB connect, listen on `PORT` (default 3000).
- `src/db.ts` — Mongoose connect via `process.env.MONGO_URI`.
- `src/models/GameSession.ts` — session: playerName, board, moves[], startedAt, finishedAt, durationMs, result, status.
- `src/models/Score.ts` — leaderboard record: playerName, durationMs, result (`win|draw`), sessionId. Indexed `{ durationMs: 1 }`.
- `src/services/gameService.ts` — `createSession`, `recordMove`, `finishGame`, `leaderboard`.
- `src/routes/player.ts` — `POST /api/player_assign`, `/api/player_turn`, `/api/finish`.
- `src/routes/leaderboard.ts` — `GET /api/leaderboard`.

## API

| Method | Path | Notes |
|---|---|---|
| POST | `/api/player_assign` | create session with `{ name, difficulty }`, server stamps `startedAt`, returns `sessionId`; 400 on invalid difficulty |
| POST | `/api/player_turn` | append human move to session (audit log) |
| POST | `/api/finish` | stamp `finishedAt`, compute `durationMs`, anti-cheat check, save Score only on a win |
| GET | `/api/leaderboard?difficulty=` | top 20 for that difficulty, `{ username, timeMs }`, sorted ascending; 400 if difficulty missing/invalid |

No `/api/computer_turn` — computer move is computed client-side via `@ttt/shared`.

## Critical rules

- **Anti-cheat is mandatory in `finishGame`**: recompute outcome from the submitted board using `evaluateOutcome(board, 'X')` from `@ttt/shared`; reject (400) on result mismatch or non-terminal board. Do not trust the client-reported result blindly.
- **Timer is server-side**: never accept a client-supplied duration. Compute `finishedAt - startedAt`.
- Save a Score only when `result === 'win'`. Store `difficulty` from the **session** (server-trusted), never from the finish body. Leaderboard queries filter by `difficulty`.
- Import all request/response types from `@ttt/shared` — do not redefine endpoint shapes here.

## Gotcha

`tsconfig.json` extends `../tsconfig.base.json` (one level up — backend is one dir under root). With `declaration: true` from the base, exported Express `Router`s need an explicit `: Router` annotation (else TS2742).
