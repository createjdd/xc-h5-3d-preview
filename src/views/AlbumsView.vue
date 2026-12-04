<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import AlbumCard from '@/components/album/AlbumCard.vue'
import AlbumForm from '@/components/album/AlbumForm.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useAlbumsStore } from '@/stores/albums'
import { usePhotosStore } from '@/stores/photos'
import { useToast } from '@/composables/useToast'

const router = useRouter()
const albumsStore = useAlbumsStore()
const photosStore = usePhotosStore()
const toast = useToast()
const creating = ref(false)

async function create(payload) {
  const album = await albumsStore.createAlbum(payload)
  if (payload.file) await photosStore.addFiles(album.id, [payload.file])
  creating.value = false
  toast('相册已创建')
}
</script>

<template>
  <main class="page">
    <header class="page-head">
      <div>
        <p class="kicker">我的相册</p>
        <h1>相册里的全景，从这里进入。</h1>
      </div>
      <button class="btn primary" type="button" @click="creating = true">新建相册</button>
    </header>
    <div v-if="albumsStore.albums.length" class="grid">
      <AlbumCard
        v-for="album in albumsStore.albums"
        :key="album.id"
        :album="album"
        @open="router.push(`/albums/${album.id}`)"
        @enter="router.push(`/gallery/${album.id}`)"
      />
    </div>
    <EmptyState v-else title="还没有相册" text="先建一个，再把照片放进去。">
      <button class="btn primary" type="button" @click="creating = true">新建相册</button>
    </EmptyState>
    <AlbumForm :open="creating" @close="creating = false" @submit="create" />
  </main>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
</style>
