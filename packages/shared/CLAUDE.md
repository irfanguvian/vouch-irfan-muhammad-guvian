# CLAUDE.md — @ttt/shared

Single source of truth for types AND game logic, imported by both `@ttt/backend` and `@ttt/frontend` via `workspace:*`. ESM, compiles to `dist/` with declarations.

## Commands

```bash
pnpm --filter @ttt/shared build   # tsc -> dist/ (run before building apps)
pnpm --filter @ttt/shared test    # vitest
```

This package MUST be built before backend/frontend — they consume `dist/index.js` + `dist/index.d.ts`.

## Source

- `src/types.ts` — `Cell` (`'X'|'O'|null`), `Board` (9 cells), `Player`, `GameResult` (`win|lose|draw`), `Outcome` (adds `in_progress`), and all API DTOs (`PlayerAssign*`, `PlayerTurn*`, `Finish*`, `Leaderboard*`).
- `src/engine.ts` — `emptyBoard`, `applyMove` (immutable, throws on occupied/out-of-range), `getWinner`, `isDraw`, `isTerminal`, `availableMoves`, `WIN_LINES`.
- `src/minimax.ts` — `bestMove(board, ai)` (unbeatable), `evaluateOutcome(board, human)`.
- `src/index.ts` — re-exports all three.

## Conventions

- Human = `'X'`, AI = `'O'`.
- Pure functions, no side effects, no I/O. `applyMove` returns a new board (immutable).
- Imports use `.js` extensions (ESM): `export * from './types.js'`.

## Tests

`src/engine.test.ts` + `src/minimax.test.ts` (vitest). The minimax suite asserts the AI **never loses** across 300 random human-first games. Any change to `minimax.ts` or `engine.ts` must keep this green.

## Adding a shared type/function

1. Add to the relevant `src/*.ts`.
2. Ensure it's re-exported via `src/index.ts`.
3. `pnpm --filter @ttt/shared build` so consumers see updated `dist/`.
4. New endpoint shapes go here as DTOs — never define them only in an app.
