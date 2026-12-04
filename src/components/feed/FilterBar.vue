<script setup>
import { CATEGORIES } from '@/constants'
import { useFeedStore } from '@/stores/feed'

const feed = useFeedStore()
const sorts = [
  { id: 'newest', label: '最新' },
  { id: 'oldest', label: '最早' },
  { id: 'title', label: '标题' },
]
</script>

<template>
  <section class="bar">
    <input v-model="feed.query" class="search" type="search" placeholder="搜索照片、描述或相册" />
    <div class="chips">
      <button type="button" :class="{ on: feed.category === '全部' }" @click="feed.category = '全部'">全部</button>
      <button
        v-for="item in CATEGORIES"
        :key="item"
        type="button"
        :class="{ on: feed.category === item }"
        @click="feed.category = item"
      >
        {{ item }}
      </button>
      <button type="button" :class="{ on: feed.favoritesOnly }" @click="feed.favoritesOnly = !feed.favoritesOnly">收藏</button>
    </div>
    <select v-model="feed.sort" aria-label="排序">
      <option v-for="item in sorts" :key="item.id" :value="item.id">{{ item.label }}</option>
    </select>
  </section>
</template>

<style scoped>
.bar { display: grid; gap: 14px; margin-bottom: 22px; }
.chips { display: flex; gap: 8px; flex-wrap: wrap; }
.chips button, select {
  border-radius: 999px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  padding: 8px 12px;
}
.chips button.on { background: var(--text); color: #111; }
select { justify-self: start; }
@media (min-width: 860px) {
  .bar { grid-template-columns: 1fr auto; align-items: center; }
  .chips { grid-column: 1 / -1; }
}
</style>
