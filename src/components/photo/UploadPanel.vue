<script setup>
import { ref } from 'vue'
import { usePhotosStore } from '@/stores/photos'

const props = defineProps({
  albumId: { type: String, required: true },
})
const emit = defineEmits(['done'])
const photosStore = usePhotosStore()
const over = ref(false)
const inputRef = ref(null)

async function take(fileList) {
  const files = [...fileList].filter(Boolean)
  if (!files.length) return
  const created = await photosStore.addFiles(props.albumId, files)
  emit('done', created)
}

function onChange(event) {
  take(event.target.files)
  event.target.value = ''
}
</script>

<template>
  <section
    class="drop"
    :class="{ over }"
    @dragover.prevent="over = true"
    @dragleave="over = false"
    @drop.prevent="over = false; take($event.dataTransfer.files)"
  >
    <div>
      <strong>上传照片</strong>
      <p>可以一次选多张，或把图片拖到这里。单张不超过 20MB。</p>
    </div>
    <button class="btn primary" type="button" @click="inputRef.click()">选择图片</button>
    <input ref="inputRef" hidden type="file" accept="image/*" multiple @change="onChange" />
  </section>
</template>

<style scoped>
.drop {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  margin-bottom: 18px;
  padding: 16px 18px;
  border-radius: 20px;
  border: 1px dashed rgba(231, 194, 122, 0.35);
  background: rgba(231, 194, 122, 0.04);
}
.drop.over { background: rgba(231, 194, 122, 0.12); }
p { margin: 6px 0 0; color: var(--muted); }
@media (max-width: 640px) {
  .drop { flex-direction: column; align-items: flex-start; }
}
</style>
