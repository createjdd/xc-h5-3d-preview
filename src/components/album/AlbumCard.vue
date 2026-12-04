<script setup>
import { computed } from 'vue'
import { isPanorama } from '@/utils/image'
import { usePhotosStore } from '@/stores/photos'

const props = defineProps({
  album: { type: Object, required: true },
})
const emit = defineEmits(['open', 'enter'])
const photosStore = usePhotosStore()
const count = computed(() => photosStore.photosOf(props.album.id).filter((photo) => photo.status === 'ready').length)
const cover = computed(() => photosStore.thumbUrls[props.album.coverPhotoId] || '')
const hasPanorama = computed(() => photosStore.photosOf(props.album.id).some((photo) => isPanorama(photo)))
</script>

<template>
  <article class="card">
    <button class="cover" type="button" @click="emit('open')">
      <img v-if="cover" :src="cover" :alt="album.title" />
      <span v-else>暂无封面</span>
    </button>
    <div class="body">
      <div class="meta">
        <span>{{ album.category }}</span>
        <span>{{ album.visibility === 'public' ? '公开' : '私密' }}</span>
      </div>
      <h3>{{ album.title }}</h3>
      <p>{{ album.description || '还没有描述' }}</p>
      <div class="foot">
        <span>{{ count }} 张</span>
        <button class="btn ghost" type="button" @click="emit('enter')">{{ hasPanorama ? '全景预览' : '预览' }}</button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.card {
  overflow: hidden;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid var(--line);
}
.cover {
  display: grid;
  place-items: center;
  width: 100%;
  aspect-ratio: 4 / 3;
  padding: 0;
  border: 0;
  background: #1b1712;
  color: var(--muted);
}
.cover img { width: 100%; height: 100%; object-fit: cover; }
.body { padding: 14px 14px 16px; }
.meta, .foot { display: flex; justify-content: space-between; gap: 8px; color: var(--muted); font-size: 13px; }
h3 { margin: 8px 0 6px; font-family: var(--serif); font-weight: 400; font-size: 30px; }
p {
  margin: 0 0 14px;
  min-height: 44px;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>
