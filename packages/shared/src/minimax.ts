import type { Board, Difficulty, Outcome, Player } from './types.js';
import { applyMove, availableMoves, getWinner, isTerminal } from './engine.js';

function opponent(player: Player): Player {
  return player === 'X' ? 'O' : 'X';
}

/**
 * Minimax score for `board` from the perspective of `ai`.
 * Win => +10 - depth (prefer faster wins); loss => -10 + depth (delay losses);
 * draw => 0. `depth` counts plies from the evaluated position.
 */
function minimax(board: Board, ai: Player, current: Player, depth: number): number {
  const winner = getWinner(board);
  if (winner === ai) return 10 - depth;
  if (winner !== null) return depth - 10;
  if (isTerminal(board)) return 0;

  const maximizing = current === ai;
  let best = maximizing ? -Infinity : Infinity;

  for (const move of availableMoves(board)) {
    const next = applyMove(board, move, current);
    const score = minimax(next, ai, opponent(current), depth + 1);
    best = maximizing ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

/**
 * Returns the optimal (unbeatable) move index for `ai` on `board`.
 * Returns -1 only if no moves are available.
 */
export function bestMove(board: Board, ai: Player): number {
  let bestScore = -Infinity;
  let bestIndex = -1;

  for (const move of availableMoves(board)) {
    const next = applyMove(board, move, ai);
    const score = minimax(next, ai, opponent(ai), 1);
    if (score > bestScore) {
      bestScore = score;
      bestIndex = move;
    }
  }
  return bestIndex;
}

/** A random empty cell, or -1 if the board is full. */
function randomMove(board: Board): number {
  const moves = availableMoves(board);
  if (moves.length === 0) return -1;
  return moves[Math.floor(Math.random() * moves.length)];
}

/**
 * Pick the AI move for the given difficulty:
 * - `easy`: a random legal move.
 * - `medium`: 50% optimal (`bestMove`), 50% random.
 * - `hard`: always optimal (`bestMove`) — unbeatable.
 */
export function chooseMove(board: Board, ai: Player, difficulty: Difficulty): number {
  switch (difficulty) {
    case 'easy':
      return randomMove(board);
    case 'medium':
      return Math.random() < 0.5 ? bestMove(board, ai) : randomMove(board);
    case 'hard':
    default:
      return bestMove(board, ai);
  }
}

/** Derive the game outcome from the human player's perspective. */
export function evaluateOutcome(board: Board, human: Player): Outcome {
  const winner = getWinner(board);
  if (winner === human) return 'win';
  if (winner !== null) return 'lose';
  if (board.every((c) => c !== null)) return 'draw';
  return 'in_progress';
}
