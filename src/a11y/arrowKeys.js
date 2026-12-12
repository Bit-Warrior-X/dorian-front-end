// Arrow-key navigation for ARIA radio groups and tab lists.
// Left/Up and Right/Down move to the previous/next enabled item,
// Home/End jump to the ends; the new item is focused and activated.
const KEYS = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
  Home: 'first',
  End: 'last'
}

function items(group, role) {
  return Array.from(group.querySelectorAll(`[role="${role}"]`)).filter(
    (el) =>
      el.closest('[role="radiogroup"], [role="tablist"]') === group &&
      !el.disabled &&
      el.getAttribute('aria-disabled') !== 'true' &&
      el.offsetParent !== null
  )
}

function onKeydown(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  const step = KEYS[event.key]
  if (step === undefined) return
  const current = event.target instanceof Element ? event.target.closest('[role="radio"], [role="tab"]') : null
  if (!current || current.tagName === 'INPUT') return
  const role = current.getAttribute('role')
  const group = current.closest(role === 'radio' ? '[role="radiogroup"]' : '[role="tablist"]')
  if (!group) return
  const list = items(group, role)
  const index = list.indexOf(current)
  if (index < 0 || list.length < 2) return
  let next
  if (step === 'first') next = list[0]
  else if (step === 'last') next = list[list.length - 1]
  else next = list[(index + step + list.length) % list.length]
  if (!next || next === current) return
  event.preventDefault()
  next.focus()
  next.click()
}

export function installArrowKeys(target = document) {
  target.addEventListener('keydown', onKeydown)
}
