<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { Difficulty, LeaderboardEntry } from '@ttt/shared';
import { getLeaderboard } from '../api/client';

const tabs: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

const active = ref<Difficulty>('easy');
const entries = ref<LeaderboardEntry[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function refresh() {
  loading.value = true;
  error.value = null;
  try {
    const res = await getLeaderboard(active.value);
    entries.value = res.entries;
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Failed to load leaderboard.';
  } finally {
    loading.value = false;
  }
}

function selectTab(value: Difficulty) {
  if (active.value === value) return;
  active.value = value;
  void refresh();
}

function formatMs(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}

onMounted(refresh);

defineExpose({ refresh, active });
</script>

<template>
  <section class="leaderboard">
    <h2>Leaderboard</h2>
    <div class="tabs" role="tablist">
      <button
        v-for="t in tabs"
        :key="t.value"
        type="button"
        role="tab"
        :aria-selected="active === t.value"
        :class="['tab', { active: active === t.value }]"
        @click="selectTab(t.value)"
      >
        {{ t.label }}
      </button>
    </div>
    <p v-if="loading" class="muted">Loading…</p>
    <p v-else-if="error" class="error">{{ error }}</p>
    <p v-else-if="entries.length === 0" class="muted">No wins recorded yet.</p>
    <table v-else>
      <thead>
        <tr>
          <th>#</th>
          <th>Player</th>
          <th>Time</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(entry, i) in entries" :key="i">
          <td>{{ i + 1 }}</td>
          <td>{{ entry.username }}</td>
          <td>{{ formatMs(entry.timeMs) }}</td>
        </tr>
      </tbody>
    </table>
  </section>
</template>

<style scoped>
.leaderboard {
  margin-top: 28px;
}
.leaderboard h2 {
  font-size: 1.25rem;
  margin-bottom: 10px;
}
.tabs {
  display: flex;
  gap: 6px;
  margin-bottom: 12px;
}
.tab {
  flex: 1;
  padding: 8px 10px;
  font-size: 0.9rem;
  font-weight: 600;
  border: 2px solid #cbd5e1;
  border-radius: 10px;
  background: #fff;
  color: #475569;
  cursor: pointer;
}
.tab.active {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th,
td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid #e2e8f0;
}
th {
  font-size: 0.85rem;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: #64748b;
}
td:last-child,
th:last-child {
  text-align: right;
}
.muted {
  color: #94a3b8;
}
.error {
  color: #dc2626;
}
</style>
