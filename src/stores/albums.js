import { defineStore } from 'pinia'
import { ref } from 'vue'
import { getAll, put, remove } from '@/db/localDb'

export const useAlbumsStore = defineStore('albums', () => {
  const albums = ref([])

  async function reload() {
    const rows = await getAll('albums')
    albums.value = rows.sort((a, b) => b.updatedAt - a.updatedAt)
  }

  async function createAlbum(payload) {
    const now = Date.now()
    const album = {
      id: crypto.randomUUID(),
      title: payload.title.trim(),
      description: payload.description.trim(),
      category: payload.category,
      visibility: payload.visibility,
      coverPhotoId: '',
      createdAt: now,
      updatedAt: now,
    }
    albums.value.unshift(album)
    await put('albums', album)
    return album
  }

  async function updateAlbum(id, patch) {
    const album = albums.value.find((item) => item.id === id)
    if (!album) return null
    Object.assign(album, patch, { updatedAt: Date.now() })
    await put('albums', { ...album })
    albums.value = [...albums.value].sort((a, b) => b.updatedAt - a.updatedAt)
    return album
  }

  async function deleteAlbum(id) {
    const { usePhotosStore } = await import('@/stores/photos')
    await usePhotosStore().removeByAlbum(id)
    albums.value = albums.value.filter((item) => item.id !== id)
    await remove('albums', id)
  }

  return { albums, reload, createAlbum, updateAlbum, deleteAlbum }
})
