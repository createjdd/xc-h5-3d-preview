<script setup>
import { reactive, watch } from 'vue'
import { CATEGORIES } from '@/constants'
import Modal from '@/components/common/Modal.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  album: { type: Object, default: null },
})
const emit = defineEmits(['close', 'submit'])
const form = reactive({
  title: '',
  description: '',
  category: '风景',
  visibility: 'public',
  file: null,
})

watch(() => props.open, (open) => {
  if (!open) return
  form.title = props.album?.title || ''
  form.description = props.album?.description || ''
  form.category = props.album?.category || '风景'
  form.visibility = props.album?.visibility || 'public'
  form.file = null
})

function onFile(event) {
  form.file = event.target.files?.[0] || null
}

function submit() {
  if (!form.title.trim()) return
  emit('submit', { ...form })
}
</script>

<template>
  <Modal :open="open" :title="album ? '编辑相册' : '新建相册'" @close="emit('close')">
    <form @submit.prevent="submit">
      <label class="field"><span>名称</span><input v-model="form.title" maxlength="40" required /></label>
      <label class="field"><span>描述</span><textarea v-model="form.description" maxlength="200" /></label>
      <label class="field">
        <span>分类</span>
        <select v-model="form.category">
          <option v-for="item in CATEGORIES" :key="item">{{ item }}</option>
        </select>
      </label>
      <div class="field">
        <span>权限</span>
        <div class="segment">
          <button type="button" :class="{ on: form.visibility === 'public' }" @click="form.visibility = 'public'">公开</button>
          <button type="button" :class="{ on: form.visibility === 'private' }" @click="form.visibility = 'private'">私密</button>
        </div>
      </div>
      <label v-if="!album" class="field">
        <span>封面图片（可选，会成为第一张照片）</span>
        <input type="file" accept="image/*" @change="onFile" />
      </label>
      <div class="actions">
        <button class="btn ghost" type="button" @click="emit('close')">取消</button>
        <button class="btn primary" type="submit">保存</button>
      </div>
    </form>
  </Modal>
</template>

<style scoped>
.actions { justify-content: flex-end; }
</style>
