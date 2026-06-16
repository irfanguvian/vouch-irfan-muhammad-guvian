<script setup lang="ts">
import type { Board as BoardValue } from '@ttt/shared';
import Cell from './Cell.vue';

defineProps<{
  board: BoardValue;
  disabled?: boolean;
}>();

const emit = defineEmits<{ (e: 'pick', index: number): void }>();
</script>

<template>
  <div class="board">
    <Cell
      v-for="(value, index) in board"
      :key="index"
      :value="value"
      :index="index"
      :disabled="disabled"
      @pick="emit('pick', $event)"
    />
  </div>
</template>

<style scoped>
.board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  width: min(90vw, 360px);
  margin: 0 auto;
}
</style>
