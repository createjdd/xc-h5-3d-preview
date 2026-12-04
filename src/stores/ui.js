import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useUiStore = defineStore('ui', () => {
  const toasts = ref([])
  const dialog = ref(null)
  let resolver = null

  function toast(message, type = 'info') {
    const id = crypto.randomUUID()
    toasts.value.push({ id, message, type })
    window.setTimeout(() => {
      toasts.value = toasts.value.filter((item) => item.id !== id)
    }, 2800)
  }

  function confirm(options) {
    return new Promise((resolve) => {
      resolver = resolve
      dialog.value = {
        title: options.title,
        message: options.message,
        confirmText: options.confirmText || '确定',
        cancelText: options.cancelText || '取消',
        danger: options.danger !== false,
      }
    })
  }

  function answer(ok) {
    resolver?.(ok)
    resolver = null
    dialog.value = null
  }

  return { toasts, dialog, toast, confirm, answer }
})
