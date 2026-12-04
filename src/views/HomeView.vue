<script setup>
import { useRouter } from 'vue-router'
import FilterBar from '@/components/feed/FilterBar.vue'
import PhotoMasonry from '@/components/feed/PhotoMasonry.vue'
import EmptyState from '@/components/common/EmptyState.vue'
import { useFeedStore } from '@/stores/feed'

const router = useRouter()
const feed = useFeedStore()

function open(item) {
  router.push({ name: 'gallery', params: { albumId: item.album.id }, query: { photo: item.photo.id } })
}
</script>

<template>
  <main class="page">
    <header class="hero">
      <p class="kicker">公开作品</p>
      <h1>普通照片照常看，全景照片可以走进去。</h1>
      <p class="lede">上传时会自动分辨。全景可以拖动环视、滚轮放大；普通照片则保持平面预览。</p>
    </header>
    <FilterBar />
    <PhotoMasonry v-if="feed.items.length" :items="feed.items" @open="open" />
    <EmptyState v-else title="没有对得上的照片" text="换一个分类，或把收藏筛选关掉。" />
  </main>
</template>

<style scoped>
.hero { margin-bottom: 28px; }
</style>
