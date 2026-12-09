import { reactive } from 'vue'

// One command palette for the whole app (Ctrl/⌘ K). Any component can open it.
const state = reactive({ open: false })

export const useCommandPalette = () => ({
  state,
  open: () => {
    state.open = true
  },
  close: () => {
    state.open = false
  },
  toggle: () => {
    state.open = !state.open
  },
})

/** Ctrl+K on Windows/Linux, ⌘K on macOS. */
export const paletteShortcutLabel = () => {
  const platform = typeof navigator !== 'undefined' ? navigator.platform || navigator.userAgent || '' : ''
  return /mac|iphone|ipad/i.test(platform) ? '⌘K' : 'Ctrl K'
}
