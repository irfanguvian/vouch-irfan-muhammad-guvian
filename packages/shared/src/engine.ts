import type { Board, Cell, Player } from './types.js';

/** All 8 winning lines (rows, columns, diagonals) as index triples. */
export const WIN_LINES: ReadonlyArray<readonly [number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

/** A fresh board of 9 empty cells. */
export function emptyBoard(): Board {
  return [null, null, null, null, null, null, null, null, null];
}

/**
 * Returns a new board with `player` placed at `index`.
 * Immutable: does not mutate the input. Throws on out-of-range or occupied cell.
 */
export function applyMove(board: Board, index: number, player: Player): Board {
  if (!Number.isInteger(index) || index < 0 || index > 8) {
    throw new Error(`applyMove: index out of range: ${index}`);
  }
  if (board[index] !== null) {
    throw new Error(`applyMove: cell ${index} is already occupied`);
  }
  const next = board.slice();
  next[index] = player;
  return next;
}

/** Returns the winning player, or null if there is no winner yet. */
export function getWinner(board: Board): Player | null {
  for (const [a, b, c] of WIN_LINES) {
    const cell: Cell = board[a];
    if (cell !== null && cell === board[b] && cell === board[c]) {
      return cell;
    }
  }
  return null;
}

/** All empty cell indices. */
export function availableMoves(board: Board): number[] {
  const moves: number[] = [];
  for (let i = 0; i < board.length; i++) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

/** True when the board is full and there is no winner. */
export function isDraw(board: Board): boolean {
  return getWinner(board) === null && board.every((c) => c !== null);
}

/** True when the game is over (someone won or it's a draw). */
export function isTerminal(board: Board): boolean {
  return getWinner(board) !== null || board.every((c) => c !== null);
}
