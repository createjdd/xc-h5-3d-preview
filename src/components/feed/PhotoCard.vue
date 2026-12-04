<script setup>
import { isPanorama } from '@/utils/image'

defineProps({
  photo: { type: Object, required: true },
  album: { type: Object, required: true },
  src: { type: String, default: '' },
})
const emit = defineEmits(['open', 'favorite'])
</script>

<template>
  <article class="card" :style="{ '--ratio': `${photo.width} / ${photo.height}` }" @click="emit('open')">
    <div class="frame">
      <img v-if="src" :src="src" :alt="photo.title" />
      <div v-else class="placeholder" />
    </div>
    <div class="veil">
      <p>{{ album.title }}</p>
      <h3>{{ photo.title }}</h3>
    </div>
    <span v-if="isPanorama(photo)" class="badge">全景</span>
    <button
      class="heart"
      type="button"
      :aria-label="photo.favorite ? '取消收藏' : '收藏'"
      @click.stop="emit('favorite')"
    >
      {{ photo.favorite ? '♥' : '♡' }}
    </button>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  margin: 0 0 14px;
  break-inside: avoid;
  border-radius: 18px;
  overflow: hidden;
  cursor: pointer;
  background: #14161c;
}
.frame { overflow: hidden; }
img, .placeholder {
  width: 100%;
  aspect-ratio: var(--ratio);
  object-fit: cover;
  transform: scale(1.001);
  transition: transform 0.55s ease;
}
.placeholder { background: linear-gradient(160deg, #2a241c, #12141a); }
.card:hover img { transform: scale(1.06); }
.veil {
  position: absolute;
  inset: auto 0 0;
  padding: 42px 14px 14px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.78));
  opacity: 0;
  transform: translateY(8px);
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.card:hover .veil, .card:focus-within .veil { opacity: 1; transform: none; }
.veil p { margin: 0 0 4px; color: var(--gold); font-size: 12px; letter-spacing: 0.08em; }
.veil h3 { margin: 0; font-family: var(--serif); font-weight: 400; font-size: 26px; }
.badge {
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(231, 194, 122, 0.92);
  color: #1a140c;
  font-size: 12px;
}
.heart {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.45);
  color: white;
}
@media (hover: none) {
  .veil { opacity: 1; transform: none; }
}
</style>
