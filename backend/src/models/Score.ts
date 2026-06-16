import mongoose, { Schema, type InferSchemaType } from 'mongoose';

const ScoreSchema = new Schema({
  playerName: { type: String, required: true },
  durationMs: { type: Number, required: true },
  result: { type: String, enum: ['win'], required: true },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
  },
  sessionId: { type: Schema.Types.ObjectId, ref: 'GameSession' },
  createdAt: { type: Date, default: Date.now },
});

// Per-difficulty leaderboard query: filter by difficulty, fastest games first.
ScoreSchema.index({ difficulty: 1, durationMs: 1 });

export type ScoreDoc = InferSchemaType<typeof ScoreSchema>;

export const Score = mongoose.model('Score', ScoreSchema);
