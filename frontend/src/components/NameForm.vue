<script setup lang="ts">
import { ref } from 'vue';
import type { Difficulty } from '@ttt/shared';

const props = defineProps<{ disabled?: boolean }>();
const emit = defineEmits<{ (e: 'start', name: string, difficulty: Difficulty): void }>();

const name = ref('');
const difficulty = ref<Difficulty>('medium');

const levels: { value: Difficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Hard' },
];

function submit() {
  const trimmed = name.value.trim();
  if (!trimmed || props.disabled) return;
  emit('start', trimmed, difficulty.value);
}
</script>

<template>
  <form class="name-form" @submit.prevent="submit">
    <input
      v-model="name"
      type="text"
      placeholder="Your name"
      maxlength="40"
      :disabled="disabled"
      aria-label="Your name"
    />
    <div class="difficulty" role="radiogroup" aria-label="Difficulty">
      <label v-for="l in levels" :key="l.value" class="diff-option">
        <input
          v-model="difficulty"
          type="radio"
          name="difficulty"
          :value="l.value"
          :disabled="disabled"
        />
        <span>{{ l.label }}</span>
      </label>
    </div>
    <button type="submit" :disabled="disabled || !name.trim()">Start game</button>
  </form>
</template>

<style scoped>
.name-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: center;
}
.name-form input[type='text'] {
  padding: 10px 14px;
  font-size: 1rem;
  border: 2px solid #cbd5e1;
  border-radius: 10px;
  min-width: 180px;
}
.difficulty {
  display: flex;
  gap: 12px;
}
.diff-option {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 0.95rem;
  cursor: pointer;
}
.name-form button {
  padding: 10px 18px;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 10px;
  background: #2563eb;
  color: #fff;
  cursor: pointer;
}
.name-form button:disabled {
  opacity: 0.5;
  cursor: default;
}
</style>
