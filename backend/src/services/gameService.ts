import {
  evaluateOutcome,
  type Board,
  type Difficulty,
  type GameResult,
  type Player,
} from '@ttt/shared';
import { GameSession } from '../models/GameSession.js';
import { Score } from '../models/Score.js';

// Game convention: human plays 'X', computer plays 'O'.
const HUMAN: Player = 'X';

const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard'];

export function isDifficulty(value: unknown): value is Difficulty {
  return typeof value === 'string' && (DIFFICULTIES as readonly string[]).includes(value);
}

export class GameError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
  }
}

export async function createSession(
  name: string,
  difficulty: Difficulty
): Promise<{ sessionId: string; startedAt: string }> {
  if (!name || typeof name !== 'string') {
    throw new GameError('name is required', 400);
  }
  if (!isDifficulty(difficulty)) {
    throw new GameError('difficulty must be one of: easy, medium, hard', 400);
  }
  const startedAt = new Date();
  const session = await GameSession.create({
    playerName: name,
    difficulty,
    startedAt,
    status: 'active',
    result: 'in_progress',
  });
  return { sessionId: session.id, startedAt: startedAt.toISOString() };
}

export async function recordMove(
  sessionId: string,
  index: number,
  board: Board
): Promise<void> {
  const session = await GameSession.findById(sessionId);
  if (!session) throw new GameError('session not found', 404);
  if (session.status !== 'active') {
    throw new GameError('session is not active', 409);
  }
  session.moves.push({ index, player: 'human', at: new Date() });
  session.board = board as string[];
  await session.save();
}

export async function finishGame(
  sessionId: string,
  result: GameResult,
  board: Board
): Promise<{ durationMs: number; saved: boolean }> {
  const session = await GameSession.findById(sessionId);
  if (!session) throw new GameError('session not found', 404);
  if (session.status === 'finished') {
    throw new GameError('session already finished', 409);
  }

  // Anti-cheat: recompute the true outcome from the submitted board and
  // reject if the client-claimed result disagrees with the engine.
  const actual = evaluateOutcome(board, HUMAN);
  if (actual === 'in_progress') {
    throw new GameError('game is not in a terminal state', 400);
  }
  if (actual !== result) {
    throw new GameError(
      `result mismatch: claimed '${result}', actual '${actual}'`,
      400
    );
  }

  const finishedAt = new Date();
  const startedAt = session.startedAt ?? finishedAt;
  const durationMs = finishedAt.getTime() - new Date(startedAt).getTime();

  session.board = board as string[];
  session.finishedAt = finishedAt;
  session.durationMs = durationMs;
  session.result = result;
  session.status = 'finished';
  await session.save();

  // Leaderboard records wins only. Difficulty comes from the session
  // (server-trusted), never from the client-supplied finish body.
  let saved = false;
  if (result === 'win') {
    await Score.create({
      playerName: session.playerName,
      durationMs,
      result,
      difficulty: session.difficulty,
      sessionId: session._id,
    });
    saved = true;
  }

  return { durationMs, saved };
}

export async function leaderboard(
  difficulty: Difficulty
): Promise<{ username: string; timeMs: number }[]> {
  const scores = await Score.find({ difficulty })
    .sort({ durationMs: 1 })
    .limit(20)
    .lean();
  return scores.map((s) => ({ username: s.playerName, timeMs: s.durationMs }));
}
