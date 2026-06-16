import type {
  Difficulty,
  PlayerAssignResponse,
  PlayerTurnRequest,
  PlayerTurnResponse,
  FinishRequest,
  FinishResponse,
  LeaderboardResponse,
} from '@ttt/shared';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!res.ok) {
    let detail = '';
    try {
      detail = await res.text();
    } catch {
      detail = '';
    }
    throw new Error(`API ${path} failed: ${res.status} ${detail}`);
  }
  return (await res.json()) as T;
}

/** Assign a session for the given player name and difficulty. */
export function playerAssign(
  name: string,
  difficulty: Difficulty,
): Promise<PlayerAssignResponse> {
  return request<PlayerAssignResponse>('/player_assign', {
    method: 'POST',
    body: JSON.stringify({ name, difficulty }),
  });
}

/** Report a human turn (anti-cheat validation server-side). */
export function playerTurn(payload: PlayerTurnRequest): Promise<PlayerTurnResponse> {
  return request<PlayerTurnResponse>('/player_turn', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Finalize a game and record the result. */
export function finish(payload: FinishRequest): Promise<FinishResponse> {
  return request<FinishResponse>('/finish', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/** Fetch the leaderboard for a difficulty (fastest wins ascending). */
export function getLeaderboard(difficulty: Difficulty): Promise<LeaderboardResponse> {
  return request<LeaderboardResponse>(`/leaderboard?difficulty=${difficulty}`);
}
