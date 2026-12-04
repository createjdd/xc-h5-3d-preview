<script setup>
import { onMounted, ref } from 'vue'
import AppHeader from '@/components/layout/AppHeader.vue'
import ConfirmDialog from '@/components/common/ConfirmDialog.vue'
import ToastStack from '@/components/common/ToastStack.vue'
import { initLibrary } from '@/stores/library'

const ready = ref(false)
const failed = ref('')

onMounted(async () => {
  try {
    await initLibrary()
    ready.value = true
  } catch (error) {
    failed.value = error?.message || '本地展廊初始化失败'
  }
})
</script>

<template>
  <div v-if="failed" class="error-screen">
    <div>
      <p class="kicker">展廊</p>
      <h1>暂时打不开</h1>
      <p>{{ failed }}</p>
    </div>
  </div>
  <div v-else-if="!ready" class="boot">
    <div>
      <p class="kicker">展廊</p>
      <h1>正在打开相册</h1>
      <p>第一次打开会在这台浏览器里生成示例相册。</p>
    </div>
  </div>
  <div v-else class="shell">
    <AppHeader />
    <RouterView />
    <ConfirmDialog />
    <ToastStack />
  </div>
</template>

<style scoped>
h1 {
  margin: 0;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 64px;
  letter-spacing: -0.04em;
}
</style>
