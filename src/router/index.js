import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import GalleryView from '@/views/GalleryView.vue'
import AlbumsView from '@/views/AlbumsView.vue'
import AlbumDetailView from '@/views/AlbumDetailView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: '发现' } },
    { path: '/gallery/:albumId', name: 'gallery', component: GalleryView, meta: { title: '全景预览' } },
    { path: '/albums', name: 'albums', component: AlbumsView, meta: { title: '我的相册' } },
    { path: '/albums/:id', name: 'album', component: AlbumDetailView, meta: { title: '相册' } },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

router.afterEach((to) => {
  document.title = `${to.meta.title || '展廊'} · 展廊`
})

export default router
