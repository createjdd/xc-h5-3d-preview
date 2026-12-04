import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useAlbumsStore } from '@/stores/albums'
import { usePhotosStore } from '@/stores/photos'

export const useFeedStore = defineStore('feed', () => {
  const query = ref('')
  const category = ref('全部')
  const sort = ref('newest')
  const favoritesOnly = ref(false)
  const albumsStore = useAlbumsStore()
  const photosStore = usePhotosStore()

  const items = computed(() => {
    const albumMap = new Map(albumsStore.albums.map((album) => [album.id, album]))
    const keyword = query.value.trim().toLowerCase()
    const list = photosStore.photos.filter((photo) => {
      const album = albumMap.get(photo.albumId)
      if (!album || album.visibility !== 'public' || photo.status !== 'ready') return false
      if (category.value !== '全部' && album.category !== category.value) return false
      if (favoritesOnly.value && !photo.favorite) return false
      if (!keyword) return true
      return `${photo.title} ${photo.description} ${album.title}`.toLowerCase().includes(keyword)
    })
    list.sort((a, b) => {
      if (sort.value === 'title') return a.title.localeCompare(b.title, 'zh')
      if (sort.value === 'oldest') return a.createdAt - b.createdAt
      return b.createdAt - a.createdAt
    })
    return list.map((photo) => ({ photo, album: albumMap.get(photo.albumId) }))
  })

  return { query, category, sort, favoritesOnly, items }
})
