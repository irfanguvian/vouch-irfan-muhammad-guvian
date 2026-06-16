export type Cell = 'X' | 'O' | null;

/** A tic-tac-toe board: always length 9 (indices 0..8, row-major). */
export type Board = Cell[];

export type Player = 'X' | 'O';

export type GameResult = 'win' | 'lose' | 'draw';

/** Outcome from the human player's perspective, including unfinished games. */
export type Outcome = 'win' | 'lose' | 'draw' | 'in_progress';

/** AI strength: easy = random, medium = mixed, hard = unbeatable minimax. */
export type Difficulty = 'easy' | 'medium' | 'hard';

// ---- API DTOs ----

export interface PlayerAssignRequest {
  name: string;
  difficulty: Difficulty;
}

export interface PlayerAssignResponse {
  sessionId: string;
  startedAt: string;
}

export interface PlayerTurnRequest {
  sessionId: string;
  index: number;
  board: Board;
}

export interface PlayerTurnResponse {
  ok: boolean;
}

export interface FinishRequest {
  sessionId: string;
  result: GameResult;
  board: Board;
}

export interface FinishResponse {
  durationMs: number;
  saved: boolean;
}

export interface LeaderboardEntry {
  username: string;
  timeMs: number;
}

export interface LeaderboardResponse {
  entries: LeaderboardEntry[];
}
