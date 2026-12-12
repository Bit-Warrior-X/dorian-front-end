// Horizontally scrolling tab bars (phones): after navigation, scroll each bar
// so its active tab is fully visible. Only scrollLeft changes, so the page
// never jumps vertically.
const BARS = '[role="tablist"], .dash-tabbar, .cfg-tabs, .edge-cfg__tabs'
const ACTIVE = '[aria-selected="true"], [aria-current="page"], .active'
const PAD = 24

export function revealActiveTabs(root = document) {
  for (const bar of root.querySelectorAll(BARS)) {
    if (bar.scrollWidth <= bar.clientWidth + 1) continue
    const active = bar.querySelector(ACTIVE)
    if (!active) continue
    const b = bar.getBoundingClientRect()
    const a = active.getBoundingClientRect()
    if (a.left < b.left + PAD) bar.scrollLeft -= b.left + PAD - a.left
    else if (a.right > b.right - PAD) bar.scrollLeft += a.right - (b.right - PAD)
  }
}

export function installTabScroll(router) {
  router.afterEach(() => {
    // Views render (and often load data) after the route resolves.
    for (const delay of [60, 400]) setTimeout(() => revealActiveTabs(), delay)
  })
}
