import { Router, type Request, type Response } from 'express';
import type {
  PlayerAssignRequest,
  PlayerAssignResponse,
  PlayerTurnRequest,
  PlayerTurnResponse,
  FinishRequest,
  FinishResponse,
} from '@ttt/shared';
import {
  createSession,
  recordMove,
  finishGame,
  GameError,
} from '../services/gameService.js';

export const playerRouter: Router = Router();

function handleError(res: Response, err: unknown): void {
  if (err instanceof GameError) {
    res.status(err.status).json({ error: err.message });
    return;
  }
  console.error(err);
  res.status(500).json({ error: 'internal server error' });
}

playerRouter.post('/player_assign', async (req: Request, res: Response) => {
  try {
    const { name, difficulty } = req.body as PlayerAssignRequest;
    const result = await createSession(name, difficulty);
    const body: PlayerAssignResponse = result;
    res.json(body);
  } catch (err) {
    handleError(res, err);
  }
});

playerRouter.post('/player_turn', async (req: Request, res: Response) => {
  try {
    const { sessionId, index, board } = req.body as PlayerTurnRequest;
    await recordMove(sessionId, index, board);
    const body: PlayerTurnResponse = { ok: true };
    res.json(body);
  } catch (err) {
    handleError(res, err);
  }
});

playerRouter.post('/finish', async (req: Request, res: Response) => {
  try {
    const { sessionId, result, board } = req.body as FinishRequest;
    const out = await finishGame(sessionId, result, board);
    const body: FinishResponse = out;
    res.json(body);
  } catch (err) {
    handleError(res, err);
  }
});
