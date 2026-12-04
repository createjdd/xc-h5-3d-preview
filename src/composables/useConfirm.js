import { useUiStore } from '@/stores/ui'

export function useConfirm() {
  const ui = useUiStore()
  return (options) => ui.confirm(options)
}
