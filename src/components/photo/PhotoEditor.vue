<script setup>
import { reactive, watch } from 'vue'
import Modal from '@/components/common/Modal.vue'

const props = defineProps({
  open: { type: Boolean, default: false },
  photo: { type: Object, default: null },
})
const emit = defineEmits(['close', 'save', 'remove'])
const form = reactive({ title: '', description: '' })

watch(() => props.photo, (photo) => {
  form.title = photo?.title || ''
  form.description = photo?.description || ''
}, { immediate: true })

function save() {
  if (!form.title.trim()) return
  emit('save', { title: form.title.trim(), description: form.description.trim() })
}
</script>

<template>
  <Modal :open="open" title="编辑照片" @close="emit('close')">
    <form v-if="photo" @submit.prevent="save">
      <label class="field"><span>名称</span><input v-model="form.title" maxlength="60" required /></label>
      <label class="field"><span>描述</span><textarea v-model="form.description" maxlength="240" /></label>
      <div class="actions">
        <button class="btn danger" type="button" @click="emit('remove')">删除</button>
        <button class="btn ghost" type="button" @click="emit('close')">取消</button>
        <button class="btn primary" type="submit">保存</button>
      </div>
    </form>
  </Modal>
</template>

<style scoped>
.actions { justify-content: flex-end; }
.danger { margin-right: auto; }
</style>
