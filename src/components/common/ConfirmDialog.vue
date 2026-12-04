<script setup>
import { storeToRefs } from 'pinia'
import { useUiStore } from '@/stores/ui'

const ui = useUiStore()
const { dialog } = storeToRefs(ui)
</script>

<template>
  <div v-if="dialog" class="backdrop" @click.self="ui.answer(false)">
    <section class="dialog" role="alertdialog" :aria-label="dialog.title">
      <h2>{{ dialog.title }}</h2>
      <p>{{ dialog.message }}</p>
      <div class="actions">
        <button class="btn ghost" type="button" @click="ui.answer(false)">{{ dialog.cancelText }}</button>
        <button :class="['btn', dialog.danger ? 'danger' : 'primary']" type="button" @click="ui.answer(true)">
          {{ dialog.confirmText }}
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  display: grid;
  place-items: center;
  padding: 20px;
  background: rgba(0, 0, 0, 0.62);
}
.dialog {
  width: min(420px, 100%);
  padding: 22px;
  border-radius: 22px;
  background: #16181f;
  border: 1px solid var(--line);
}
h2 { margin: 0; font-family: var(--serif); font-weight: 400; font-size: 32px; }
p { color: var(--muted); line-height: 1.6; }
.actions { justify-content: flex-end; }
</style>
