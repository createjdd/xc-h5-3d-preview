<script setup>
defineProps({
  title: { type: String, default: '' },
  index: { type: Number, default: -1 },
  total: { type: Number, default: 0 },
  focused: { type: Boolean, default: false },
  fullscreen: { type: Boolean, default: false },
})
defineEmits(['back', 'prev', 'next', 'reset', 'fullscreen'])
</script>

<template>
  <div class="toolbar">
    <button class="btn ghost" type="button" @click="$emit('back')">返回</button>
    <button class="btn ghost" type="button" :disabled="total < 2" @click="$emit('prev')">上一张</button>
    <span v-if="total">{{ index >= 0 ? index + 1 : '—' }} / {{ total }}</span>
    <button class="btn ghost" type="button" :disabled="total < 2" @click="$emit('next')">下一张</button>
    <button class="btn ghost" type="button" @click="$emit('reset')">重置视角</button>
    <button class="btn primary" type="button" @click="$emit('fullscreen')">{{ fullscreen ? '退出全屏' : '全屏' }}</button>
  </div>
</template>

<style scoped>
.toolbar {
  position: absolute;
  left: 50%;
  bottom: 18px;
  z-index: 2;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  align-items: center;
  width: max-content;
  max-width: calc(100% - 24px);
  overflow: auto;
  padding: 8px;
  border-radius: 999px;
  background: rgba(12, 13, 16, 0.78);
  border: 1px solid var(--line);
  backdrop-filter: blur(12px);
}
span { color: var(--muted); font-size: 13px; padding: 0 4px; white-space: nowrap; }
.btn { padding: 8px 12px; white-space: nowrap; }
</style>
