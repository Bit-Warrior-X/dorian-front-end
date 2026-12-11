// On narrow screens the topbar buttons wrap to the left of the page, so a
// popover anchored to the button's right edge runs off screen. phonePopoverStyle
// places it under the anchor instead, 12px from both screen edges.
const PHONE_MAX = 760
const GAP = 8
const EDGE = 12

export const phonePopoverStyle = (anchorEl) => {
  if (!anchorEl || typeof window === 'undefined' || window.innerWidth > PHONE_MAX) return {}
  const rect = anchorEl.getBoundingClientRect()
  const top = Math.round(rect.bottom + GAP)
  return {
    position: 'fixed',
    top: `${top}px`,
    left: `${EDGE}px`,
    right: `${EDGE}px`,
    width: 'auto',
    minWidth: '0',
    maxWidth: 'none',
    maxHeight: `calc(100vh - ${top + EDGE}px)`,
  }
}
