// Escape closes the open popover (row "⋯" menus, Filters panels, pickers):
// any visible [aria-haspopup][aria-expanded="true"] trigger. The trigger is
// clicked to close (each view keeps its own toggle logic) and gets focus back.
// Dialogs handle Escape themselves (v-modal stops the event first); the bell
// and account menu have their own handlers and are skipped.
const SKIP = '.app-topbar-actions, .alarm-bell'

function onKeydown(event) {
  if (event.key !== 'Escape' || event.defaultPrevented) return
  const open = [...document.querySelectorAll('[aria-haspopup][aria-expanded="true"]')].filter(
    (el) => el.offsetParent !== null && !el.closest(SKIP)
  )
  if (!open.length) return
  const active = document.activeElement
  // Prefer the popover that holds focus; otherwise the most recently rendered.
  const trigger =
    open.find((el) => el === active || (el.parentElement && el.parentElement.contains(active))) ||
    open[open.length - 1]
  event.preventDefault()
  trigger.click()
  trigger.focus()
}

export function installPopoverEscape(target = document) {
  target.addEventListener('keydown', onKeydown)
}
