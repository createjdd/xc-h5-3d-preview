import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { deleteBlob, getAll, getBlob, put, putBlob, remove } from '@/db/localDb'
import { processFile } from '@/utils/image'

const urlCache = new Map()
const fileMemory = new Map()

export const usePhotosStore = defineStore('photos', () => {
  const photos = ref([])
  const thumbUrls = reactive({})

  function photosOf(albumId) {
    return photos.value
      .filter((photo) => photo.albumId === albumId)
      .sort((a, b) => a.order - b.order || a.createdAt - b.createdAt)
  }

  async function reload() {
    photos.value = await getAll('photos')
    await Promise.all(photos.value.map((photo) => hydrate(photo)))
  }

  async function urlFor(photoId, variant) {
    const key = `${photoId}:${variant}`
    if (urlCache.has(key)) return urlCache.get(key)
    const blob = await getBlob(key)
    if (!blob) return ''
    const url = URL.createObjectURL(blob)
    urlCache.set(key, url)
    return url
  }

  async function hydrate(photo) {
    if (photo.status !== 'ready') return
    thumbUrls[photo.id] = await urlFor(photo.id, 'thumb')
  }

  async function addFiles(albumId, files) {
    const start = photosOf(albumId).reduce((max, photo) => Math.max(max, photo.order), -1) + 1
    const created = []
    ;[...files].forEach((file, index) => {
      const photo = {
        id: crypto.randomUUID(),
        albumId,
        title: file.name.replace(/\.[^.]+$/, '') || '未命名',
        description: '',
        width: 1,
        height: 1,
        view: 'flat',
        span: 0,
        order: start + index,
        favorite: false,
        status: 'uploading',
        progress: 0,
        errorMessage: '',
        createdAt: Date.now() + index,
        updatedAt: Date.now(),
      }
      fileMemory.set(photo.id, file)
      photos.value.push(photo)
      created.push(photo)
    })
    for (const photo of created) await persist(photo)
    for (const photo of created) await uploadOne(photo)
    return created
  }

  async function uploadOne(photo) {
    const file = fileMemory.get(photo.id)
    if (!file) {
      photo.status = 'error'
      photo.errorMessage = '找不到原文件，请重新选择'
      await persist(photo)
      return
    }
    try {
      photo.status = 'uploading'
      photo.errorMessage = ''
      const result = await processFile(file, (progress) => {
        photo.progress = progress
      })
      await putBlob(`${photo.id}:thumb`, result.thumb)
      await putBlob(`${photo.id}:full`, result.full)
      photo.width = result.width
      photo.height = result.height
      photo.view = result.view
      photo.span = result.span
      photo.status = 'ready'
      photo.progress = 100
      photo.updatedAt = Date.now()
      await persist(photo)
      await hydrate(photo)
      fileMemory.delete(photo.id)
      const { useAlbumsStore } = await import('@/stores/albums')
      const albums = useAlbumsStore()
      const album = albums.albums.find((item) => item.id === photo.albumId)
      if (album && !album.coverPhotoId) {
        await albums.updateAlbum(album.id, { coverPhotoId: photo.id })
      }
    } catch (error) {
      photo.status = 'error'
      photo.progress = 0
      photo.errorMessage = error?.message || '上传失败'
      await persist(photo)
    }
  }

  async function retry(id) {
    const photo = photos.value.find((item) => item.id === id)
    if (photo) await uploadOne(photo)
  }

  async function updatePhoto(id, patch) {
    const photo = photos.value.find((item) => item.id === id)
    if (!photo) return
    Object.assign(photo, patch, { updatedAt: Date.now() })
    await persist(photo)
  }

  async function toggleFavorite(id) {
    const photo = photos.value.find((item) => item.id === id)
    if (!photo) return
    photo.favorite = !photo.favorite
    photo.updatedAt = Date.now()
    await persist(photo)
  }

  async function removePhoto(id) {
    await purge(id)
  }

  async function removePhotos(ids) {
    for (const id of ids) await purge(id)
  }

  async function removeByAlbum(albumId) {
    const ids = photos.value.filter((photo) => photo.albumId === albumId).map((photo) => photo.id)
    for (const id of ids) await purge(id)
  }

  async function reorder(albumId, orderedIds) {
    const now = Date.now()
    for (let index = 0; index < orderedIds.length; index += 1) {
      const photo = photos.value.find((item) => item.id === orderedIds[index])
      if (!photo || photo.albumId !== albumId) continue
      photo.order = index
      photo.updatedAt = now
      await persist(photo)
    }
  }

  async function purge(id) {
    const removed = photos.value.find((photo) => photo.id === id)
    photos.value = photos.value.filter((photo) => photo.id !== id)
    delete thumbUrls[id]
    fileMemory.delete(id)
    for (const variant of ['thumb', 'full']) {
      const key = `${id}:${variant}`
      const url = urlCache.get(key)
      if (url) URL.revokeObjectURL(url)
      urlCache.delete(key)
      await deleteBlob(key)
    }
    await remove('photos', id)
    if (!removed) return
    const { useAlbumsStore } = await import('@/stores/albums')
    const albums = useAlbumsStore()
    const album = albums.albums.find((item) => item.coverPhotoId === id)
    if (!album) return
    const next = photosOf(album.id).find((photo) => photo.status === 'ready')
    await albums.updateAlbum(album.id, { coverPhotoId: next?.id || '' })
  }

  function persist(photo) {
    return put('photos', { ...photo })
  }

  return {
    photos,
    thumbUrls,
    photosOf,
    reload,
    urlFor,
    addFiles,
    retry,
    updatePhoto,
    toggleFavorite,
    removePhoto,
    removePhotos,
    removeByAlbum,
    reorder,
  }
})
