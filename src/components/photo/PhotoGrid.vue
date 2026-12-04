<script setup>
import { ref } from 'vue'
import { isPanorama } from '@/utils/image'
import { usePhotosStore } from '@/stores/photos'

const props = defineProps({
  photos: { type: Array, default: () => [] },
  batch: { type: Boolean, default: false },
  selected: { type: Array, default: () => [] },
})
const emit = defineEmits(['open', 'edit', 'toggle', 'reorder', 'cover', 'retry', 'remove'])
const photosStore = usePhotosStore()
const dragId = ref('')
const overId = ref('')

function onDragStart(photo) {
  dragId.value = photo.id
}

function onDrop(photo) {
  if (!dragId.value || dragId.value === photo.id) return
  const ids = props.photos.map((item) => item.id)
  const from = ids.indexOf(dragId.value)
  const to = ids.indexOf(photo.id)
  const [moved] = ids.splice(from, 1)
  ids.splice(to, 0, moved)
  emit('reorder', ids)
  dragId.value = ''
  overId.value = ''
}
</script>

<template>
  <div class="grid">
    <article
      v-for="(photo, index) in photos"
      :key="photo.id"
      class="tile"
      :class="{ selected: selected.includes(photo.id), over: overId === photo.id }"
      draggable="true"
      @dragstart="onDragStart(photo)"
      @dragover.prevent="overId = photo.id"
      @drop.prevent="onDrop(photo)"
      @dragend="dragId = ''; overId = ''"
      @click="batch ? emit('toggle', photo.id) : photo.status === 'ready' && emit('open', photo)"
    >
      <img v-if="photosStore.thumbUrls[photo.id]" :src="photosStore.thumbUrls[photo.id]" :alt="photo.title" />
      <div v-else class="fallback" />
      <div v-if="photo.status === 'uploading'" class="state">
        <span>上传中 {{ photo.progress }}%</span>
        <i :style="{ width: `${photo.progress}%` }" />
      </div>
      <div v-else-if="photo.status === 'error'" class="state error">
        <span>{{ photo.errorMessage || '上传失败' }}</span>
        <button type="button" @click.stop="emit('retry', photo)">重试</button>
        <button type="button" @click.stop="emit('remove', photo)">删除</button>
      </div>
      <span v-if="isPanorama(photo)" class="badge">全景</span>
      <div v-if="photo.status === 'ready'" class="shade">
        <span class="index">{{ index + 1 }}</span>
        <strong>{{ photo.title }}</strong>
        <div class="tools">
          <button type="button" @click.stop="emit('edit', photo)">编辑</button>
          <button type="button" @click.stop="emit('cover', photo)">设为封面</button>
        </div>
      </div>
      <span v-if="batch && photo.status === 'ready'" class="check">{{ selected.includes(photo.id) ? '✓' : '' }}</span>
    </article>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
.tile {
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  background: #14161c;
  border: 1px solid transparent;
  cursor: grab;
}
.tile.selected, .tile.over { border-color: var(--gold); }
img, .fallback { width: 100%; aspect-ratio: 1; object-fit: cover; }
.fallback { background: #211c17; }
.shade, .state {
  position: absolute;
  inset: auto 0 0;
  display: grid;
  gap: 6px;
  padding: 28px 10px 10px;
  background: linear-gradient(transparent, rgba(0, 0, 0, 0.82));
}
.state { inset: 0; place-content: end; }
.state i { display: block; height: 3px; background: var(--gold); }
.state.error { color: #ffd0d0; }
.badge {
  position: absolute;
  top: 8px;
  left: 8px;
  padding: 3px 8px;
  border-radius: 999px;
  background: rgba(231, 194, 122, 0.92);
  color: #1a140c;
  font-size: 12px;
}
.index { color: var(--gold); font-size: 12px; }
.tools { display: flex; gap: 6px; }
.tools button, .state button {
  border: 0;
  border-radius: 999px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.16);
}
.check {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 22px;
  height: 22px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: var(--gold);
  color: var(--ink);
  font-size: 13px;
}
</style>
