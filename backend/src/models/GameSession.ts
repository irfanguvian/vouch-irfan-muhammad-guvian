import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const MoveSchema = new Schema(
  {
    index: { type: Number, required: true },
    player: { type: String, required: true }, // 'human' | 'computer'
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const GameSessionSchema = new Schema({
  playerName: { type: String, required: true },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
  },
  board: { type: [String], default: [] }, // 9 cells: 'X' | 'O' | null
  moves: { type: [MoveSchema], default: [] },
  startedAt: { type: Date, required: true },
  finishedAt: { type: Date },
  durationMs: { type: Number },
  result: {
    type: String,
    enum: ['win', 'lose', 'draw', 'in_progress'],
    default: 'in_progress',
  },
  status: {
    type: String,
    enum: ['active', 'finished'],
    default: 'active',
  },
});

export type GameSessionDoc = InferSchemaType<typeof GameSessionSchema>;

export const GameSession = mongoose.model('GameSession', GameSessionSchema);
