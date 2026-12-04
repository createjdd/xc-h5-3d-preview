<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import UploadPanel from '@/components/photo/UploadPanel.vue'
import PhotoGrid from '@/components/photo/PhotoGrid.vue'
import PhotoEditor from '@/components/photo/PhotoEditor.vue'
import AlbumForm from '@/components/album/AlbumForm.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useAlbumsStore } from '@/stores/albums'
import { usePhotosStore } from '@/stores/photos'
import { isPanorama } from '@/utils/image'
import { useConfirm } from '@/composables/useConfirm'
import { useToast } from '@/composables/useToast'

const route = useRoute()
const router = useRouter()
const albumsStore = useAlbumsStore()
const photosStore = usePhotosStore()
const confirm = useConfirm()
const toast = useToast()
const editingAlbum = ref(false)
const editingPhoto = ref(null)
const batch = ref(false)
const selected = ref([])

const album = computed(() => albumsStore.albums.find((item) => item.id === route.params.id))
const photos = computed(() => photosStore.photosOf(route.params.id))
const readyCount = computed(() => photos.value.filter((photo) => photo.status === 'ready').length)
const cover = computed(() => photosStore.thumbUrls[album.value?.coverPhotoId] || '')

function openPhoto(photo) {
  router.push({ name: 'gallery', params: { albumId: album.value.id }, query: { photo: photo.id } })
}

async function saveAlbum(payload) {
  await albumsStore.updateAlbum(album.value.id, {
    title: payload.title.trim(),
    description: payload.description.trim(),
    category: payload.category,
    visibility: payload.visibility,
  })
  editingAlbum.value = false
  toast('相册已更新')
}

async function removeAlbum() {
  const ok = await confirm({
    title: '删除相册',
    message: `删除「${album.value.title}」后，里面的照片也会一起删除。`,
    confirmText: '删除',
  })
  if (!ok) return
  await albumsStore.deleteAlbum(album.value.id)
  toast('相册已删除')
  router.push('/albums')
}

async function savePhoto(patch) {
  await photosStore.updatePhoto(editingPhoto.value.id, patch)
  editingPhoto.value = null
  toast('照片已更新')
}

async function removePhoto(photo) {
  const target = photo || editingPhoto.value
  const ok = await confirm({
    title: '删除照片',
    message: `删除「${target.title}」后无法恢复。`,
    confirmText: '删除',
  })
  if (!ok) return
  await photosStore.removePhoto(target.id)
  selected.value = selected.value.filter((id) => id !== target.id)
  editingPhoto.value = null
  toast('照片已删除')
}

async function removeSelected() {
  const ok = await confirm({
    title: '删除所选照片',
    message: `将删除 ${selected.value.length} 张照片。`,
    confirmText: '删除',
  })
  if (!ok) return
  await photosStore.removePhotos(selected.value)
  selected.value = []
  batch.value = false
  toast('所选照片已删除')
}

function toggle(id) {
  selected.value = selected.value.includes(id)
    ? selected.value.filter((item) => item !== id)
    : [...selected.value, id]
}

async function reorder(ids) {
  await photosStore.reorder(album.value.id, ids)
}

async function setCover(photo) {
  await albumsStore.updateAlbum(album.value.id, { coverPhotoId: photo.id })
  toast('已设为封面')
}

async function onUploaded(created) {
  const failed = created.filter((photo) => photo.status === 'error').length
  const panoramas = created.filter((photo) => isPanorama(photo)).length
  const added = created.length - failed
  const note = panoramas ? `，其中 ${panoramas} 张是全景` : ''
  toast(failed ? `${added} 张已加入${note}，${failed} 张失败` : `已加入 ${added} 张照片${note}`)
}

async function share() {
  const url = `${location.origin}/gallery/${album.value.id}`
  try {
    await navigator.clipboard.writeText(url)
    toast(album.value.visibility === 'private' ? '私密相册链接已复制' : '预览链接已复制')
  } catch {
    toast('复制失败，请手动复制地址栏', 'error')
  }
}
</script>

<template>
  <main v-if="album" class="page">
    <section class="hero">
      <div class="cover">
        <img v-if="cover" :src="cover" :alt="album.title" />
      </div>
      <div>
        <p class="kicker">{{ album.category }} · {{ album.visibility === 'public' ? '公开' : '私密' }}</p>
        <h1>{{ album.title }}</h1>
        <p class="lede">{{ album.description || '这个相册还没有描述。' }}</p>
        <p class="count">{{ readyCount }} 张照片</p>
        <div class="actions">
          <RouterLink class="btn primary" :to="`/gallery/${album.id}`">{{ photos.some((photo) => isPanorama(photo)) ? '全景预览' : '预览照片' }}</RouterLink>
          <button class="btn ghost" type="button" @click="editingAlbum = true">编辑相册</button>
          <button class="btn ghost" type="button" @click="share">分享</button>
          <button class="btn danger" type="button" @click="removeAlbum">删除相册</button>
        </div>
      </div>
    </section>

    <UploadPanel :album-id="album.id" @done="onUploaded" />

    <div class="bar">
      <p>拖拽照片可以改变预览时的切换顺序。全景图会自动标出来。</p>
      <div class="actions">
        <button class="btn ghost" type="button" @click="batch = !batch; selected = []">
          {{ batch ? '完成管理' : '批量管理' }}
        </button>
        <button v-if="batch" class="btn danger" type="button" :disabled="!selected.length" @click="removeSelected">
          删除所选 {{ selected.length || '' }}
        </button>
      </div>
    </div>

    <PhotoGrid
      v-if="photos.length"
      :photos="photos"
      :batch="batch"
      :selected="selected"
      @open="openPhoto"
      @edit="editingPhoto = $event"
      @toggle="toggle"
      @reorder="reorder"
      @cover="setCover"
      @retry="photosStore.retry($event.id)"
      @remove="removePhoto"
    />
    <EmptyState v-else title="相册是空的" text="上传后会自动识别普通照片和全景照片。" />

    <AlbumForm :open="editingAlbum" :album="album" @close="editingAlbum = false" @submit="saveAlbum" />
    <PhotoEditor
      :open="Boolean(editingPhoto)"
      :photo="editingPhoto"
      @close="editingPhoto = null"
      @save="savePhoto"
      @remove="removePhoto()"
    />
  </main>
  <main v-else class="page">
    <EmptyState title="找不到这个相册" text="它可能已经被删除了。">
      <RouterLink class="btn primary" to="/albums">返回相册</RouterLink>
    </EmptyState>
  </main>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 28px;
  align-items: end;
  margin-bottom: 28px;
}
.cover {
  aspect-ratio: 4 / 3;
  border-radius: 22px;
  overflow: hidden;
  background: linear-gradient(160deg, #3a2d22, #14161c);
}
.cover img { width: 100%; height: 100%; object-fit: cover; }
.count { color: var(--gold); }
.bar {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  margin-bottom: 14px;
}
.bar p { margin: 0; color: var(--muted); }
@media (max-width: 800px) {
  .hero { grid-template-columns: 1fr; }
  .bar { align-items: flex-start; flex-direction: column; }
}
</style>
