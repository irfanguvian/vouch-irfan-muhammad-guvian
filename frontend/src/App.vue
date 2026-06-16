<script setup lang="ts">
import { ref } from 'vue';
import type { Difficulty } from '@ttt/shared';
import NameForm from './components/NameForm.vue';
import Board from './components/Board.vue';
import Leaderboard from './components/Leaderboard.vue';
import { useGame } from './composables/useGame';

const leaderboard = ref<InstanceType<typeof Leaderboard> | null>(null);
const lastName = ref('');
const lastDifficulty = ref<Difficulty>('medium');

const { board, status, result, phase, busy, error, difficulty, start, playHuman } = useGame(
  () => {
    // Show the tab for the difficulty just played so the new score is visible.
    if (leaderboard.value) leaderboard.value.active = difficulty.value;
    leaderboard.value?.refresh();
  },
);

function onStart(name: string, level?: Difficulty) {
  const target = name.trim() || lastName.value;
  if (!target) return;
  lastName.value = target;
  lastDifficulty.value = level ?? lastDifficulty.value;
  void start(target, lastDifficulty.value);
}

function onPick(index: number) {
  void playHuman(index);
}

function bannerClass() {
  if (result.value === 'win') return 'banner win';
  if (result.value === 'lose') return 'banner lose';
  if (result.value === 'draw') return 'banner draw';
  return 'banner';
}
</script>

<template>
  <main class="app">
    <h1>Tic-Tac-Toe</h1>
    <p class="subtitle">You are X. Pick a difficulty and race the clock — only wins make the board.</p>

    <NameForm :disabled="busy && phase === 'idle'" @start="onStart" />

    <p v-if="error" class="error">{{ error }}</p>

    <template v-if="phase !== 'idle'">
      <p :class="bannerClass()">{{ status }}</p>
      <Board :board="board" :disabled="phase !== 'playing' || busy" @pick="onPick" />
      <button v-if="phase === 'finished'" class="again" @click="onStart(lastName)">Play again</button>
    </template>

    <Leaderboard ref="leaderboard" />
  </main>
</template>

<style scoped>
.app {
  max-width: 420px;
  margin: 0 auto;
  padding: 32px 16px 64px;
  text-align: center;
}
h1 {
  font-size: 2rem;
  margin-bottom: 4px;
}
.subtitle {
  color: #64748b;
  margin-bottom: 24px;
}
.banner {
  font-size: 1.1rem;
  font-weight: 600;
  margin: 18px 0;
  min-height: 1.5em;
}
.banner.win {
  color: #16a34a;
}
.banner.lose {
  color: #dc2626;
}
.banner.draw {
  color: #d97706;
}
.error {
  color: #dc2626;
  margin: 12px 0;
}
.again {
  margin-top: 18px;
  padding: 10px 18px;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: #fff;
  cursor: pointer;
}
</style>
