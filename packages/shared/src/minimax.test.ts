import { describe, it, expect } from 'vitest';
import { bestMove, chooseMove, evaluateOutcome } from './minimax.js';
import { emptyBoard, applyMove, availableMoves, isTerminal, getWinner } from './engine.js';
import type { Board, Player } from './types.js';

// Human = 'X' (plays first), AI = 'O'.
const HUMAN: Player = 'X';
const AI: Player = 'O';

function randomMove(board: Board): number {
  const moves = availableMoves(board);
  return moves[Math.floor(Math.random() * moves.length)];
}

/** Play a full game: human (random) moves first, AI plays optimally. */
function playGame(): Board {
  let board = emptyBoard();
  let turn: Player = HUMAN;
  while (!isTerminal(board)) {
    const move = turn === HUMAN ? randomMove(board) : bestMove(board, AI);
    board = applyMove(board, move, turn);
    turn = turn === HUMAN ? AI : HUMAN;
  }
  return board;
}

describe('minimax bestMove', () => {
  it('returns a valid move on an empty board', () => {
    const move = bestMove(emptyBoard(), AI);
    expect(move).toBeGreaterThanOrEqual(0);
    expect(move).toBeLessThanOrEqual(8);
  });

  it('blocks an immediate human win', () => {
    // Human has X at 0,1 — AI must play 2 to block.
    const board: Board = ['X', 'X', null, null, 'O', null, null, null, null];
    expect(bestMove(board, AI)).toBe(2);
  });

  it('takes an immediate winning move', () => {
    // AI has O at 0,1 — must complete at 2.
    const board: Board = ['O', 'O', null, 'X', 'X', null, null, null, null];
    expect(bestMove(board, AI)).toBe(2);
  });

  it('never loses across 300 random human-first games', () => {
    for (let i = 0; i < 300; i++) {
      const board = playGame();
      const winner = getWinner(board);
      // AI ('O') must win or draw — the human ('X') must never win.
      expect(winner).not.toBe(HUMAN);
    }
  });
});

describe('chooseMove', () => {
  const boards: Board[] = [
    emptyBoard(),
    ['X', null, null, null, 'O', null, null, null, null],
    ['X', 'X', null, null, 'O', null, null, null, null],
    ['O', 'O', null, 'X', 'X', null, null, null, null],
  ];

  it('hard equals bestMove on every board', () => {
    for (const board of boards) {
      expect(chooseMove(board, AI, 'hard')).toBe(bestMove(board, AI));
    }
  });

  it('easy and medium always return a legal move', () => {
    for (let i = 0; i < 200; i++) {
      for (const board of boards) {
        const legal = availableMoves(board);
        expect(legal).toContain(chooseMove(board, AI, 'easy'));
        expect(legal).toContain(chooseMove(board, AI, 'medium'));
      }
    }
  });

  it('returns -1 on a full board', () => {
    const full: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(chooseMove(full, AI, 'easy')).toBe(-1);
  });
});

describe('evaluateOutcome', () => {
  it('reports win for the human', () => {
    const board: Board = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(evaluateOutcome(board, HUMAN)).toBe('win');
  });

  it('reports lose when AI wins', () => {
    const board: Board = ['O', 'O', 'O', 'X', 'X', null, null, null, null];
    expect(evaluateOutcome(board, HUMAN)).toBe('lose');
  });

  it('reports draw on a full no-winner board', () => {
    const board: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(evaluateOutcome(board, HUMAN)).toBe('draw');
  });

  it('reports in_progress mid-game', () => {
    const board: Board = ['X', null, null, null, 'O', null, null, null, null];
    expect(evaluateOutcome(board, HUMAN)).toBe('in_progress');
  });
});
