import { Router, type Request, type Response } from 'express';
import type { LeaderboardResponse } from '@ttt/shared';
import { leaderboard, isDifficulty } from '../services/gameService.js';

export const leaderboardRouter: Router = Router();

leaderboardRouter.get('/leaderboard', async (req: Request, res: Response) => {
  try {
    const { difficulty } = req.query;
    if (!isDifficulty(difficulty)) {
      res
        .status(400)
        .json({ error: 'difficulty query must be one of: easy, medium, hard' });
      return;
    }
    const entries = await leaderboard(difficulty);
    const body: LeaderboardResponse = { entries };
    res.json(body);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal server error' });
  }
});
