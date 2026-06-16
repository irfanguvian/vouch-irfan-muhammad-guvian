# CLAUDE.md — @ttt/frontend

Vue 3 + Vite + TypeScript SPA. Runs the tic-tac-toe game (board + minimax via `@ttt/shared`) and talks to the backend over `/api`.

## Commands

```bash
pnpm --filter @ttt/frontend dev      # vite dev server :5173
pnpm --filter @ttt/frontend build    # vue-tsc -b && vite build
pnpm --filter @ttt/frontend preview
```

Dev server proxies `/api` -> `http://localhost:3000` (see `vite.config.ts`). Requires `@ttt/shared` built and the backend running.

## Source

- `src/main.ts` — mounts `App.vue`.
- `src/api/client.ts` — typed fetch wrapper using `@ttt/shared` DTOs: `playerAssign`, `playerTurn`, `finish`, `getLeaderboard`.
- `src/composables/useGame.ts` — game state + flow. Board from `emptyBoard()`, human=`X`, AI=`O`. `playHuman(index)`: apply human move + POST `player_turn`; if not terminal, compute AI move via `bestMove` and apply; on terminal, derive result via `evaluateOutcome` and POST `finish`, then refresh leaderboard.
- `src/components/` — `NameForm.vue`, `Cell.vue`, `Board.vue` (3x3 responsive grid), `Leaderboard.vue` (ascending `timeMs`, rendered as seconds).
- `src/App.vue` — wires NameForm -> Board + result banner + Leaderboard, with Play-again.

## Conventions

- Human = `'X'`, AI = `'O'`.
- **All game logic comes from `@ttt/shared`** (`emptyBoard`, `applyMove`, `getWinner`, `isTerminal`, `bestMove`, `evaluateOutcome`). Do not reimplement board/win/minimax logic in components.
- Use `@ttt/shared` DTO types for every API call — keeps frontend and backend in lockstep.
- `Outcome` from a terminal board is never `in_progress`; cast to `GameResult` when POSTing `finish`.

## Gotcha

`tsconfig.json` extends `../tsconfig.base.json` (one level up — frontend is one dir under root, NOT `../../`). Wrong depth triggers TS5083.
