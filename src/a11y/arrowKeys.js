// Arrow-key navigation for ARIA radio groups, tab lists and menus.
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

// Menus: Up/Down/Home/End move focus between items (no activation);
// ArrowDown on an open menu trigger moves into its menu.
function menuItems(menu) {
  return Array.from(menu.querySelectorAll('[role="menuitem"]')).filter(
    (el) => el.closest('[role="menu"]') === menu && !el.disabled && el.offsetParent !== null
  )
}

function onMenuKey(event) {
  const target = event.target instanceof Element ? event.target : null
  if (!target) return false
  if (target.matches('[aria-haspopup="menu"][aria-expanded="true"]') && event.key === 'ArrowDown') {
    const menu = target.parentElement && target.parentElement.querySelector('[role="menu"]')
    const first = menu && menuItems(menu)[0]
    if (!first) return false
    event.preventDefault()
    first.focus()
    return true
  }
  const item = target.closest('[role="menuitem"]')
  const menu = item && item.closest('[role="menu"]')
  if (!menu || !['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return false
  const list = menuItems(menu)
  const index = list.indexOf(item)
  if (!list.length) return false
  let next
  if (event.key === 'Home') next = list[0]
  else if (event.key === 'End') next = list[list.length - 1]
  else next = list[(index + (event.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]
  event.preventDefault()
  next.focus()
  return true
}

function onKeydown(event) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
  if (onMenuKey(event)) return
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
