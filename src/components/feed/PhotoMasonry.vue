<script setup>
import PhotoCard from '@/components/feed/PhotoCard.vue'
import { usePhotosStore } from '@/stores/photos'

defineProps({
  items: { type: Array, default: () => [] },
})
const emit = defineEmits(['open'])
const photosStore = usePhotosStore()
</script>

<template>
  <div class="masonry">
    <PhotoCard
      v-for="item in items"
      :key="item.photo.id"
      :photo="item.photo"
      :album="item.album"
      :src="photosStore.thumbUrls[item.photo.id]"
      @open="emit('open', item)"
      @favorite="photosStore.toggleFavorite(item.photo.id)"
    />
  </div>
</template>

<style scoped>
.masonry { columns: 4 240px; column-gap: 14px; }
@media (max-width: 720px) {
  .masonry { columns: 2 140px; }
}
</style>
