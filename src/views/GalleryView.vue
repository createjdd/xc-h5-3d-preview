<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import GalleryStage from '@/components/gallery/GalleryStage.vue'
import GalleryToolbar from '@/components/gallery/GalleryToolbar.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { isPanorama, resolveView } from '@/utils/image'
import { useAlbumsStore } from '@/stores/albums'
import { usePhotosStore } from '@/stores/photos'

const route = useRoute()
const router = useRouter()
const albumsStore = useAlbumsStore()
const photosStore = usePhotosStore()
const stageRef = ref(null)
const pageRef = ref(null)
const focusId = ref(typeof route.query.photo === 'string' ? route.query.photo : '')
const fullscreen = ref(false)

const album = computed(() => albumsStore.albums.find((item) => item.id === route.params.albumId))
const ready = computed(() => photosStore.photosOf(route.params.albumId).filter((photo) => photo.status === 'ready'))
const focused = computed(() => ready.value.find((photo) => photo.id === focusId.value) || null)
const index = computed(() => ready.value.findIndex((photo) => photo.id === focusId.value))
const viewLabel = computed(() => {
  const view = resolveView(focused.value).view
  if (view === 'sphere') return '360 全景'
  if (view === 'cylinder') return '宽幅全景'
  return '普通照片'
})
const hint = computed(() => (
  isPanorama(focused.value)
    ? '拖动环视 · 滚轮或双指缩放'
    : '拖动平移 · 滚轮缩放'
))

watch(ready, (list) => {
  if (!list.length) return
  if (list.some((photo) => photo.id === focusId.value)) return
  const panorama = list.find((photo) => isPanorama(photo))
  focusId.value = (panorama || list[0]).id
}, { immediate: true })

watch(focusId, (id) => {
  const current = typeof route.query.photo === 'string' ? route.query.photo : ''
  if (current === id) return
  router.replace({ query: id ? { photo: id } : {} })
})

function step(delta) {
  if (ready.value.length < 2) return
  const current = index.value < 0 ? 0 : index.value
  const next = (current + delta + ready.value.length) % ready.value.length
  focusId.value = ready.value[next].id
}

function onKey(event) {
  const tag = event.target?.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA') return
  if (event.key === 'ArrowRight') step(1)
  if (event.key === 'ArrowLeft') step(-1)
}

function syncFullscreen() {
  fullscreen.value = document.fullscreenElement === pageRef.value
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else pageRef.value?.requestFullscreen?.()
}

onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  window.addEventListener('keydown', onKey)
})

onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <main v-if="album" ref="pageRef" class="gallery">
    <GalleryStage ref="stageRef" :photo="focused">
      <div v-if="focused" class="caption">
        <p>{{ album.title }} · {{ viewLabel }}</p>
        <h2>{{ focused.title }}</h2>
        <p v-if="focused.description">{{ focused.description }}</p>
        <button class="btn ghost" type="button" @click="photosStore.toggleFavorite(focused.id)">
          {{ focused.favorite ? '已收藏' : '收藏' }}
        </button>
      </div>
      <div v-else class="empty-note">
        <EmptyState title="这个相册还没有照片" text="上传之后，全景图会自动用可环视的方式打开。">
          <RouterLink class="btn primary" :to="`/albums/${album.id}`">去上传</RouterLink>
        </EmptyState>
      </div>
      <p v-if="focused" class="hint">{{ hint }}</p>
    </GalleryStage>
    <GalleryToolbar
      :index="index"
      :total="ready.length"
      :fullscreen="fullscreen"
      @back="router.push(`/albums/${album.id}`)"
      @prev="step(-1)"
      @next="step(1)"
      @reset="stageRef?.reset()"
      @fullscreen="toggleFullscreen"
    />
  </main>
  <main v-else class="page">
    <EmptyState title="找不到这个相册" text="它可能已经被删除了。">
      <RouterLink class="btn primary" to="/">回首页</RouterLink>
    </EmptyState>
  </main>
</template>

<style scoped>
.gallery { position: relative; height: calc(100dvh - var(--header)); }
.caption, .hint, .empty-note { position: absolute; z-index: 2; }
.caption {
  top: 18px;
  left: 18px;
  max-width: min(420px, calc(100% - 36px));
  padding: 16px 16px 14px;
  border-radius: 18px;
  background: rgba(12, 13, 16, 0.72);
  border: 1px solid var(--line);
}
.caption p { margin: 0; color: var(--muted); }
.caption h2 { margin: 4px 0 8px; font-family: var(--serif); font-weight: 400; font-size: 36px; }
.hint { top: 18px; right: 18px; margin: 0; color: var(--muted); }
.empty-note { inset: 0; display: grid; place-items: center; padding: 24px; pointer-events: none; }
.empty-note :deep(.empty) { pointer-events: auto; background: rgba(12, 13, 16, 0.8); }
</style>
