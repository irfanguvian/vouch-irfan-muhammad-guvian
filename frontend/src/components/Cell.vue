<script setup lang="ts">
import type { Cell as CellValue } from '@ttt/shared';

const props = defineProps<{
  value: CellValue;
  index: number;
  disabled?: boolean;
}>();

const emit = defineEmits<{ (e: 'pick', index: number): void }>();

function onClick() {
  if (props.disabled || props.value !== null) return;
  emit('pick', props.index);
}
</script>

<template>
  <button
    class="cell"
    :class="{ x: value === 'X', o: value === 'O' }"
    :disabled="disabled || value !== null"
    @click="onClick"
  >
    {{ value ?? '' }}
  </button>
</template>

<style scoped>
.cell {
  aspect-ratio: 1 / 1;
  font-size: clamp(2rem, 12vw, 4rem);
  font-weight: 700;
  border: 2px solid #cbd5e1;
  border-radius: 12px;
  background: #fff;
  color: #1e293b;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.05s ease;
}
.cell:disabled {
  cursor: default;
}
.cell:not(:disabled):hover {
  background: #f1f5f9;
}
.cell:not(:disabled):active {
  transform: scale(0.97);
}
.cell.x {
  color: #2563eb;
}
.cell.o {
  color: #dc2626;
}
</style>
