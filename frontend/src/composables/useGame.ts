import { computed, ref } from 'vue';
import {
  emptyBoard,
  applyMove,
  chooseMove,
  evaluateOutcome,
  isTerminal,
  type Board,
  type Difficulty,
  type GameResult,
  type Outcome,
} from '@ttt/shared';
import { playerAssign, playerTurn, finish } from '../api/client';

const HUMAN = 'X' as const;
const AI = 'O' as const;

type Phase = 'idle' | 'playing' | 'finished';

/** Reactive game state + actions wiring the engine to the backend API. */
export function useGame(onFinish?: () => void) {
  const board = ref<Board>(emptyBoard());
  const sessionId = ref<string | null>(null);
  const difficulty = ref<Difficulty>('medium');
  const phase = ref<Phase>('idle');
  const outcome = ref<Outcome>('in_progress');
  const busy = ref(false);
  const error = ref<string | null>(null);

  const result = computed<GameResult | null>(() =>
    outcome.value === 'in_progress' ? null : outcome.value,
  );

  const status = computed<string>(() => {
    if (error.value) return error.value;
    switch (phase.value) {
      case 'idle':
        return 'Enter your name to start.';
      case 'finished':
        if (outcome.value === 'win') return 'You win!';
        if (outcome.value === 'lose') return 'You lose.';
        return "It's a draw.";
      default:
        return busy.value ? 'AI is thinking…' : 'Your move (X).';
    }
  });

  async function start(name: string, level: Difficulty): Promise<void> {
    error.value = null;
    busy.value = true;
    try {
      difficulty.value = level;
      const res = await playerAssign(name, level);
      sessionId.value = res.sessionId;
      board.value = emptyBoard();
      outcome.value = 'in_progress';
      phase.value = 'playing';
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to start game.';
    } finally {
      busy.value = false;
    }
  }

  async function settle(): Promise<void> {
    outcome.value = evaluateOutcome(board.value, HUMAN);
    phase.value = 'finished';
    const sid = sessionId.value;
    if (!sid) return;
    try {
      // Outcome here is always terminal (win/lose/draw), never in_progress.
      await finish({ sessionId: sid, result: outcome.value as GameResult, board: board.value });
      onFinish?.();
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Failed to record result.';
    }
  }

  async function playHuman(index: number): Promise<void> {
    if (phase.value !== 'playing' || busy.value) return;
    if (board.value[index] !== null) return;
    const sid = sessionId.value;
    if (!sid) return;

    error.value = null;
    busy.value = true;
    try {
      const afterHuman = applyMove(board.value, index, HUMAN);
      board.value = afterHuman;
      await playerTurn({ sessionId: sid, index, board: afterHuman });

      if (isTerminal(afterHuman)) {
        await settle();
        return;
      }

      const aiIndex = chooseMove(afterHuman, AI, difficulty.value);
      if (aiIndex >= 0) {
        board.value = applyMove(afterHuman, aiIndex, AI);
      }

      if (isTerminal(board.value)) {
        await settle();
      }
    } catch (e) {
      error.value = e instanceof Error ? e.message : 'Move failed.';
    } finally {
      busy.value = false;
    }
  }

  return {
    board,
    status,
    result,
    outcome,
    phase,
    busy,
    error,
    difficulty,
    start,
    playHuman,
  };
}
