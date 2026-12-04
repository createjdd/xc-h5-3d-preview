<script setup>
import { storeToRefs } from 'pinia'
import { useUiStore } from '@/stores/ui'

const { toasts } = storeToRefs(useUiStore())
</script>

<template>
  <div class="stack" aria-live="polite">
    <p v-for="item in toasts" :key="item.id" :class="item.type">{{ item.message }}</p>
  </div>
</template>

<style scoped>
.stack {
  position: fixed;
  right: 16px;
  bottom: 16px;
  z-index: 60;
  display: grid;
  gap: 8px;
}
p {
  margin: 0;
  padding: 12px 14px;
  border-radius: 14px;
  background: #f4f1ea;
  color: #16140f;
  box-shadow: var(--shadow);
}
p.error { background: #ffd5d5; }
</style>
