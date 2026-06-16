import { describe, it, expect } from 'vitest';
import {
  emptyBoard,
  applyMove,
  getWinner,
  isDraw,
  isTerminal,
  availableMoves,
  WIN_LINES,
} from './engine.js';
import type { Board } from './types.js';

describe('emptyBoard', () => {
  it('creates 9 null cells', () => {
    const b = emptyBoard();
    expect(b).toHaveLength(9);
    expect(b.every((c) => c === null)).toBe(true);
  });
});

describe('applyMove', () => {
  it('places a mark immutably', () => {
    const b = emptyBoard();
    const next = applyMove(b, 4, 'X');
    expect(next[4]).toBe('X');
    expect(b[4]).toBeNull(); // original untouched
  });

  it('throws on occupied cell', () => {
    const b = applyMove(emptyBoard(), 0, 'X');
    expect(() => applyMove(b, 0, 'O')).toThrow();
  });

  it('throws on out-of-range index', () => {
    expect(() => applyMove(emptyBoard(), 9, 'X')).toThrow();
    expect(() => applyMove(emptyBoard(), -1, 'X')).toThrow();
  });
});

describe('getWinner', () => {
  it('detects all 8 win lines for X', () => {
    for (const [a, b, c] of WIN_LINES) {
      const board: Board = emptyBoard();
      board[a] = 'X';
      board[b] = 'X';
      board[c] = 'X';
      expect(getWinner(board)).toBe('X');
    }
  });

  it('detects all 8 win lines for O', () => {
    for (const [a, b, c] of WIN_LINES) {
      const board: Board = emptyBoard();
      board[a] = 'O';
      board[b] = 'O';
      board[c] = 'O';
      expect(getWinner(board)).toBe('O');
    }
  });

  it('returns null when there is no winner', () => {
    expect(getWinner(emptyBoard())).toBeNull();
    // Full board, no line: a classic draw layout
    const draw: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(getWinner(draw)).toBeNull();
  });
});

describe('isDraw / isTerminal', () => {
  it('isDraw true for full board with no winner', () => {
    const draw: Board = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
    expect(isDraw(draw)).toBe(true);
    expect(isTerminal(draw)).toBe(true);
  });

  it('isDraw false when a winner exists', () => {
    const win: Board = ['X', 'X', 'X', 'O', 'O', null, null, null, null];
    expect(isDraw(win)).toBe(false);
    expect(isTerminal(win)).toBe(true);
  });

  it('isTerminal false mid-game', () => {
    const mid: Board = ['X', null, null, null, 'O', null, null, null, null];
    expect(isTerminal(mid)).toBe(false);
  });
});

describe('availableMoves', () => {
  it('lists empty indices', () => {
    const b: Board = ['X', null, 'O', null, null, null, null, null, null];
    expect(availableMoves(b)).toEqual([1, 3, 4, 5, 6, 7, 8]);
  });
});
