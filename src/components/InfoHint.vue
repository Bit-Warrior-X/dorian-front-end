<template>
  <span
    ref="anchorRef"
    class="info-hint"
    tabindex="0"
    role="img"
    :aria-label="ariaLabel || text"
    @mouseenter="onAnchorEnter"
    @mouseleave="onAnchorLeave"
    @focus="showTooltip"
    @blur="onAnchorBlur"
  >
    <span class="info-hint__icon" aria-hidden="true">
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 10.5v6" />
        <circle cx="12" cy="7.5" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    </span>
    <Teleport to="body">
      <span
        v-if="visible"
        ref="tipRef"
        class="info-hint-tooltip"
        :class="{
          'info-hint-tooltip--wide': wide || text.length > 240,
          'info-hint-tooltip--bottom': placement === 'bottom',
        }"
        :style="tooltipStyle"
        role="tooltip"
        @mouseenter="onTipEnter"
        @mouseleave="onTipLeave"
      ><span class="info-hint-tooltip__body" :style="bodyStyle">{{ text }}</span></span>
    </Teleport>
  </span>
</template>

<script setup>
import { nextTick, onBeforeUnmount, ref } from 'vue'

const props = defineProps({
  text: {
    type: String,
    required: true,
  },
  ariaLabel: {
    type: String,
    default: '',
  },
  // Wider tooltip for longer, categorized help copy.
  wide: {
    type: Boolean,
    default: false,
  },
})

const anchorRef = ref(null)
const tipRef = ref(null)
const visible = ref(false)
const placement = ref('top')
const tooltipStyle = ref({})
const bodyStyle = ref({})

let repositionHandler = null
let hideTimer = null
let overTip = false

const clearHideTimer = () => {
  if (!hideTimer) return
  clearTimeout(hideTimer)
  hideTimer = null
}

const updatePosition = () => {
  const el = anchorRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  const tip = tipRef.value
  const gap = 10
  const pad = 8
  const tipW = tip?.offsetWidth || (props.wide || props.text.length > 240 ? 420 : 280)
  const tipH = tip?.offsetHeight || 120
  const viewH = window.innerHeight

  const spaceAbove = rect.top - pad
  const spaceBelow = viewH - rect.bottom - pad
  const preferBottom = spaceAbove < Math.min(tipH + gap, spaceBelow) && spaceBelow >= spaceAbove
  placement.value = preferBottom ? 'bottom' : 'top'

  const anchorX = rect.left + rect.width / 2
  const halfW = tipW / 2
  const left = Math.min(Math.max(anchorX, halfW + pad), window.innerWidth - halfW - pad)
  // Keep the arrow on the icon when the box is pushed in from a window edge.
  const arrowX = Math.min(Math.max(anchorX - (left - halfW), 14), tipW - 14)

  // Keep the box fully in view when possible (no forced inner scrollbar).
  let top = preferBottom ? rect.bottom : rect.top
  if (tip) {
    const estimatedTop = preferBottom ? rect.bottom + gap : rect.top - tipH - gap
    if (estimatedTop < pad) {
      placement.value = 'bottom'
      top = rect.bottom
    } else if (estimatedTop + tipH > viewH - pad && spaceAbove >= spaceBelow) {
      placement.value = 'top'
      top = rect.top
    }
  }

  tooltipStyle.value = {
    left: `${left}px`,
    top: `${top}px`,
    '--arrow-x': `${arrowX}px`,
  }
  // Only the text scrolls, and only when it cannot fit the window; the arrow
  // stays outside the scroll box so it is never clipped.
  bodyStyle.value = { maxHeight: `${Math.max(96, viewH - pad * 2 - 28)}px` }
}

const bindReposition = () => {
  if (repositionHandler) return
  repositionHandler = () => {
    if (visible.value) updatePosition()
  }
  window.addEventListener('scroll', repositionHandler, true)
  window.addEventListener('resize', repositionHandler)
}

const unbindReposition = () => {
  if (!repositionHandler) return
  window.removeEventListener('scroll', repositionHandler, true)
  window.removeEventListener('resize', repositionHandler)
  repositionHandler = null
}

const showTooltip = async () => {
  clearHideTimer()
  visible.value = true
  await nextTick()
  updatePosition()
  requestAnimationFrame(() => updatePosition())
  bindReposition()
}

const hideTooltip = () => {
  clearHideTimer()
  overTip = false
  visible.value = false
  placement.value = 'top'
  unbindReposition()
}

const scheduleHide = () => {
  clearHideTimer()
  hideTimer = setTimeout(() => {
    if (!overTip) hideTooltip()
  }, 160)
}

const onAnchorEnter = () => {
  showTooltip()
}

const onAnchorLeave = () => {
  scheduleHide()
}

const onAnchorBlur = () => {
  // Keep open if focus moved into the tip (selectable text).
  scheduleHide()
}

const onTipEnter = () => {
  overTip = true
  clearHideTimer()
}

const onTipLeave = () => {
  overTip = false
  scheduleHide()
}

onBeforeUnmount(() => {
  hideTooltip()
})
</script>
