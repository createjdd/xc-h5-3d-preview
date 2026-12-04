import { useUiStore } from '@/stores/ui'

export function useToast() {
  const ui = useUiStore()
  return (message, type) => ui.toast(message, type)
}
