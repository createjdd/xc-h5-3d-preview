<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <header class="header">
    <RouterLink to="/" class="logo">展廊</RouterLink>
    <nav>
      <RouterLink to="/" custom v-slot="{ href, navigate, isExactActive }">
        <a :href="href" :class="{ 'is-active': isExactActive }" @click="navigate">发现</a>
      </RouterLink>
      <RouterLink to="/albums">我的相册</RouterLink>
    </nav>
    <button class="avatar" type="button" aria-label="本地访客" @click="open = !open">客</button>
    <div v-if="open" class="popover" @click="open = false">
      <strong>本地访客</strong>
      <p>第一阶段没有账号。相册和照片保存在这台浏览器里。</p>
    </div>
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  height: var(--header);
  display: flex;
  align-items: center;
  gap: 28px;
  padding: 0 22px;
  background: rgba(9, 10, 12, 0.78);
  backdrop-filter: blur(16px);
  border-bottom: 1px solid var(--line);
}
.logo {
  font-family: var(--serif);
  font-size: 28px;
  letter-spacing: -0.04em;
}
nav { display: flex; gap: 18px; color: var(--muted); }
nav a.is-active, nav :deep(.router-link-active) { color: var(--text); }
.avatar {
  margin-left: auto;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: 1px solid var(--line);
  background: #241c14;
  color: var(--gold);
}
.popover {
  position: absolute;
  top: 60px;
  right: 18px;
  width: min(280px, calc(100vw - 32px));
  padding: 16px;
  border-radius: 16px;
  background: #16181e;
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
}
.popover p { margin: 8px 0 0; color: var(--muted); line-height: 1.5; }
@media (max-width: 640px) {
  .header { gap: 14px; padding: 0 14px; }
}
</style>
