<script setup>
defineProps({
  title: { type: String, required: true },
  text: { type: String, default: '' },
})
</script>

<template>
  <section class="empty">
    <h2>{{ title }}</h2>
    <p v-if="text">{{ text }}</p>
    <slot />
  </section>
</template>

<style scoped>
.empty {
  padding: 48px 20px;
  text-align: center;
  border: 1px dashed var(--line);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.02);
}
h2 { margin: 0; font-family: var(--serif); font-weight: 400; font-size: 36px; }
p { color: var(--muted); }
</style>
