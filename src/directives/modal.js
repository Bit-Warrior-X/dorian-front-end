// v-modal="closeFn" — keyboard behaviour for a dialog backdrop.
//
// While the element is mounted it:
//   • moves focus into the dialog ([autofocus], else the first field, else
//     the first control, else the dialog itself);
//   • keeps Tab / Shift+Tab inside it;
//   • closes it on Escape by calling closeFn (omit the value to only trap);
//   • gives the dialog role="dialog", aria-modal and aria-labelledby (its
//     first heading) when the markup does not already;
//   • returns focus to whatever was focused before it opened.
// Nested dialogs stack: only the top one handles keys.

const stack = []

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',')

const visible = (el) => {
  const rect = el.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0 && getComputedStyle(el).visibility !== 'hidden'
}

const focusables = (root) => [...root.querySelectorAll(FOCUSABLE)].filter(visible)

let headingSeq = 0

const dialogNode = (root) =>
  root.querySelector('[role="dialog"], [role="alertdialog"]') || root.firstElementChild || root

const decorate = (root) => {
  const dialog = dialogNode(root)
  if (!dialog.getAttribute('role')) dialog.setAttribute('role', 'dialog')
  if (!dialog.hasAttribute('aria-modal')) dialog.setAttribute('aria-modal', 'true')
  if (!dialog.hasAttribute('aria-labelledby') && !dialog.hasAttribute('aria-label')) {
    const heading = dialog.querySelector('h1, h2, h3, h4')
    if (heading) {
      if (!heading.id) heading.id = `modal-title-${++headingSeq}`
      dialog.setAttribute('aria-labelledby', heading.id)
    }
  }
  if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1')
  return dialog
}

const focusInitial = (state) => {
  const { el } = state
  if (el.contains(document.activeElement) && document.activeElement !== el) return
  const preferred =
    el.querySelector('[autofocus]') ||
    focusables(el).find((node) => node.matches('input:not([type="checkbox"]):not([type="radio"]), select, textarea'))
  const target = preferred || focusables(el)[0] || state.dialog
  target?.focus({ preventScroll: true })
}

const onKeydown = (event) => {
  const state = stack[stack.length - 1]
  if (!state) return

  if (event.key === 'Escape') {
    if (typeof state.close !== 'function') return
    event.preventDefault()
    event.stopPropagation()
    state.close()
    return
  }

  if (event.key !== 'Tab') return
  const items = focusables(state.el)
  if (!items.length) {
    event.preventDefault()
    state.dialog?.focus({ preventScroll: true })
    return
  }
  const first = items[0]
  const last = items[items.length - 1]
  const active = document.activeElement
  if (!state.el.contains(active)) {
    event.preventDefault()
    ;(event.shiftKey ? last : first).focus()
  } else if (event.shiftKey && (active === first || active === state.dialog)) {
    event.preventDefault()
    last.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first.focus()
  }
}

const attach = () => document.addEventListener('keydown', onKeydown, true)
const detach = () => document.removeEventListener('keydown', onKeydown, true)

export default {
  mounted(el, binding) {
    const state = {
      el,
      close: binding.value,
      previous: document.activeElement instanceof HTMLElement ? document.activeElement : null,
      dialog: decorate(el),
    }
    el.__modalState = state
    if (!stack.length) attach()
    stack.push(state)
    // Let the dialog's content render (v-if children, transitions) first.
    requestAnimationFrame(() => focusInitial(state))
  },
  updated(el, binding) {
    if (el.__modalState) el.__modalState.close = binding.value
  },
  unmounted(el) {
    const state = el.__modalState
    if (!state) return
    const index = stack.indexOf(state)
    if (index !== -1) stack.splice(index, 1)
    if (!stack.length) detach()
    const previous = state.previous
    setTimeout(() => {
      if (previous && previous.isConnected && !stack.length) previous.focus({ preventScroll: true })
    }, 0)
  },
}
