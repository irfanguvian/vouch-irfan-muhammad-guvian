import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDb } from './db.js';
import { playerRouter } from './routes/player.js';
import { leaderboardRouter } from './routes/leaderboard.js';

const app = express();
const PORT = Number(process.env.PORT ?? 3000);

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', playerRouter);
app.use('/api', leaderboardRouter);

async function start(): Promise<void> {
  await connectDb();
  app.listen(PORT, () => {
    console.log(`backend listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('failed to start backend', err);
  process.exit(1);
});
