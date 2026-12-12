<template>
  <Teleport to="body">
    <Transition name="cmdk-fade">
      <div v-if="palette.state.open" class="cmdk-overlay" @mousedown.self="palette.close()">
        <div class="cmdk" role="dialog" aria-modal="true" aria-label="Search and jump">
          <div class="cmdk-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <input
              ref="inputRef"
              class="cmdk-input"
              v-model="query"
              type="text"
              placeholder="Search sites, edges, pages and actions…"
              aria-label="Search"
              aria-controls="cmdk-list"
              :aria-activedescendant="activeId"
              autocomplete="off"
              spellcheck="false"
              @keydown="onKeydown"
            />
            <kbd class="cmdk-kbd">Esc</kbd>
          </div>

          <div id="cmdk-list" ref="listRef" class="cmdk-list" role="listbox">
            <p v-if="loading && !flat.length" class="cmdk-empty">Loading…</p>
            <p v-else-if="!flat.length" class="cmdk-empty">No match for “{{ query }}”.</p>
            <template v-for="group in groups" :key="group.name">
              <p class="cmdk-group">{{ group.name }}</p>
              <button
                v-for="item in group.items"
                :id="`cmdk-${item.index}`"
                :key="item.key"
                type="button"
                role="option"
                class="cmdk-item"
                :class="{ active: item.index === active }"
                :aria-selected="item.index === active"
                @mousemove="active = item.index"
                @click="run(item)"
              >
                <span class="cmdk-item__icon" :class="`tone-${item.tone || 'neutral'}`" aria-hidden="true">
                  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
                    <path v-for="(d, i) in ICONS[item.icon] || ICONS.page" :key="i" :d="d" />
                  </svg>
                </span>
                <span class="cmdk-item__text">
                  <strong>{{ item.label }}</strong>
                  <small v-if="item.hint">{{ item.hint }}</small>
                </span>
                <span v-if="item.badge" class="cmdk-item__badge" :class="`tone-${item.badgeTone || 'neutral'}`">{{ item.badge }}</span>
                <span class="cmdk-item__enter" aria-hidden="true">↵</span>
              </button>
            </template>
          </div>

          <footer class="cmdk-foot">
            <span><kbd>↑</kbd><kbd>↓</kbd> move</span>
            <span><kbd>↵</kbd> open</span>
            <span><kbd>Esc</kbd> close</span>
            <span class="cmdk-foot__right"><kbd>{{ shortcut }}</kbd> anywhere</span>
          </footer>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { fetchSites } from '@/api/sites'
import { fetchServers } from '@/api/servers'
import { useAuth } from '@/stores/auth'
import { paletteShortcutLabel, useCommandPalette } from '@/stores/commandPalette'
import { useTheme } from '@/stores/theme'

const palette = useCommandPalette()
const router = useRouter()
const auth = useAuth()
const theme = useTheme()
const shortcut = paletteShortcutLabel()

const query = ref('')
const active = ref(0)
const inputRef = ref(null)
const listRef = ref(null)
const loading = ref(false)
const sites = ref([])
const edges = ref([])
let loadedAt = 0

const ICONS = {
  page: ['M4 5h16v14H4z', 'M4 9h16'],
  site: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', 'M3 12h18', 'M12 3c2.5 2.7 3.6 5.7 3.6 9s-1.1 6.3-3.6 9c-2.5-2.7-3.6-5.7-3.6-9S9.5 5.7 12 3z'],
  edge: ['M4 5h16v6H4z', 'M4 13h16v6H4z', 'M8 8h.01', 'M8 16h.01'],
  shield: ['M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z'],
  plus: ['M12 5v14', 'M5 12h14'],
  chart: ['M4 20V10', 'M10 20V4', 'M16 20v-7', 'M22 20H2'],
  theme: ['M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z'],
  doc: ['M6 3h9l3 3v15H6z', 'M9 10h6', 'M9 14h6'],
  bill: ['M5 3h14v18l-3-2-2 2-2-2-2 2-2-2-3 2z', 'M9 8h6', 'M9 12h6'],
  lock: ['M5 11h14v10H5z', 'M8 11V8a4 4 0 0 1 8 0v3'],
}

const isAdmin = computed(() => String(auth.state.user?.role || '').toLowerCase() === 'admin')

const SECTION_LABEL = {
  servers: 'Edges',
  sites: 'Sites',
  waf: 'Security',
  analytics: 'Analytics',
  license: 'Billing',
  docs: 'Docs',
  users: 'Account',
}

const ICON_FOR_SECTION = { servers: 'edge', sites: 'site', waf: 'shield', analytics: 'chart', license: 'bill', docs: 'doc', users: 'lock' }

// Every titled, parameter-free page under /app (docs sub-pages included).
const pageItems = computed(() => {
  const seen = new Set()
  const out = []
  for (const r of router.getRoutes()) {
    if (!r.name || r.redirect || !r.meta?.title || /[:*]/.test(r.path) || !r.path.startsWith('/app')) continue
    if (r.meta.requiresAdmin && !isAdmin.value) continue
    if (seen.has(r.name)) continue
    seen.add(r.name)
    const section = r.meta.section || (r.path.startsWith('/app/docs') ? 'docs' : '')
    const docs = r.path.startsWith('/app/docs/')
    out.push({
      key: `page:${r.name}`,
      group: docs ? 'Docs' : 'Pages',
      label: docs ? `Docs · ${r.meta.title}` : r.meta.title,
      hint: SECTION_LABEL[section] || '',
      icon: ICON_FOR_SECTION[section] || 'page',
      keywords: `${r.meta.description || ''} ${r.path}`,
      to: { name: r.name },
    })
  }
  return out
})

const SITE_TABS = [
  { tab: 'traffic', label: 'Delivery', keywords: 'cache compression ports' },
  { tab: 'waf', label: 'Protect', keywords: 'waf firewall rules' },
  { tab: 'shield', label: 'Proxy Shield', keywords: 'xtream iptv shield' },
  { tab: 'origin', label: 'Origin', keywords: 'upstream backend routing' },
  { tab: 'certificate', label: 'Certificates', keywords: 'ssl tls https' },
]

const siteItems = computed(() =>
  sites.value.flatMap((site) => {
    const domain = site.domain || `Site #${site.id}`
    const enabled = String(site.status || '').toUpperCase() !== 'DISABLE'
    const base = {
      key: `site:${site.id}`,
      group: 'Sites',
      label: domain,
      hint: 'Configure site',
      icon: 'site',
      tone: 'site',
      badge: enabled ? '' : 'Disabled',
      badgeTone: 'muted',
      keywords: `site domain ${site.id}`,
      to: { name: 'site-settings', query: { siteId: String(site.id) } },
    }
    const tabs = SITE_TABS.map((t) => ({
      key: `site:${site.id}:${t.tab}`,
      group: 'Sites',
      label: `${domain} › ${t.label}`,
      hint: '',
      icon: t.tab === 'shield' || t.tab === 'waf' ? 'shield' : 'site',
      tone: 'site',
      keywords: `${t.keywords} ${domain}`,
      deep: true,
      to: { name: 'site-settings', query: { siteId: String(site.id), tab: t.tab } },
    }))
    return [base, ...tabs]
  }),
)

const edgeItems = computed(() =>
  edges.value.map((edge) => ({
    key: `edge:${edge.id}`,
    group: 'Edges',
    label: edge.name || `Edge #${edge.id}`,
    hint: [edge.ip, edge.license].filter(Boolean).join(' · '),
    icon: 'edge',
    tone: 'edge',
    keywords: `edge server node ${edge.ip || ''} ${edge.id}`,
    to: { name: 'server-settings', query: { server: String(edge.id) } },
  })),
)

const actionItems = computed(() => [
  {
    key: 'act:new-site',
    group: 'Actions',
    label: isAdmin.value ? 'Add a site' : 'Order site protection',
    icon: 'plus',
    tone: 'accent',
    keywords: 'new create domain site',
    to: isAdmin.value ? { name: 'site-list', query: { new: '1' } } : { name: 'order-new', query: { purpose: 'site_platform' } },
  },
  {
    key: 'act:new-edge',
    group: 'Actions',
    label: isAdmin.value ? 'Add an edge' : 'Order edge protection',
    icon: 'plus',
    tone: 'accent',
    keywords: 'new create server edge node',
    to: isAdmin.value ? { name: 'server-list', query: { new: '1' } } : { name: 'order-new', query: { purpose: 'edge' } },
  },
  {
    key: 'act:addon',
    group: 'Actions',
    label: 'Order an add-on',
    hint: 'Sites, L4 or Proxy Shield for what you have',
    icon: 'bill',
    tone: 'accent',
    keywords: 'buy addon proxy shield l4 upgrade',
    to: { name: 'order-new', query: { addon: '1' } },
  },
  {
    key: 'act:theme',
    group: 'Actions',
    label: theme.isDark?.value ? 'Switch to light theme' : 'Switch to dark theme',
    icon: 'theme',
    keywords: 'theme dark light mode appearance',
    run: () => theme.toggleTheme(),
  },
])

// Subsequence match with bonuses for prefix, word starts and adjacency.
const score = (text, q) => {
  if (!q) return 1
  const t = text.toLowerCase()
  const idx = t.indexOf(q)
  if (idx === 0) return 1000 - t.length
  if (idx > 0) return (/[\s›·./-]/.test(t[idx - 1]) ? 800 : 600) - idx
  let pos = 0
  let s = 0
  let last = -2
  for (const ch of q) {
    const found = t.indexOf(ch, pos)
    if (found < 0) return 0
    s += found === last + 1 ? 6 : 1
    if (found === 0 || /[\s›·./-]/.test(t[found - 1])) s += 4
    last = found
    pos = found + 1
  }
  return s
}

const GROUP_ORDER = ['Actions', 'Sites', 'Edges', 'Pages', 'Docs']
const GROUP_LIMIT = { Actions: 4, Sites: 8, Edges: 6, Pages: 8, Docs: 5 }

const flat = computed(() => {
  const q = query.value.trim().toLowerCase()
  const all = [...actionItems.value, ...siteItems.value, ...edgeItems.value, ...pageItems.value]
  const ranked = []
  for (const item of all) {
    // Tab shortcuts of a site only show once the user searches for them.
    if (!q && item.deep) continue
    if (!q && item.group === 'Docs') continue
    const s = Math.max(score(item.label, q), q ? score(item.keywords || '', q) * 0.5 : 0)
    if (s > 0) ranked.push({ ...item, s })
  }
  const out = []
  for (const name of GROUP_ORDER) {
    const items = ranked.filter((i) => i.group === name)
    if (q) items.sort((a, b) => b.s - a.s)
    out.push(...items.slice(0, GROUP_LIMIT[name]))
  }
  return out.map((item, index) => ({ ...item, index }))
})

const groups = computed(() => {
  const out = []
  for (const item of flat.value) {
    let g = out[out.length - 1]
    if (!g || g.name !== item.group) {
      g = { name: item.group, items: [] }
      out.push(g)
    }
    g.items.push(item)
  }
  return out
})

const activeId = computed(() => (flat.value.length ? `cmdk-${active.value}` : undefined))

watch(query, () => {
  active.value = 0
})

const scrollActiveIntoView = () => {
  nextTick(() => {
    listRef.value?.querySelector('.cmdk-item.active')?.scrollIntoView({ block: 'nearest' })
  })
}

const onKeydown = (event) => {
  const n = flat.value.length
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (n) active.value = (active.value + 1) % n
    scrollActiveIntoView()
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (n) active.value = (active.value - 1 + n) % n
    scrollActiveIntoView()
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const item = flat.value[active.value]
    if (item) run(item)
  } else if (event.key === 'Escape') {
    event.preventDefault()
    palette.close()
  }
}

const run = async (item) => {
  palette.close()
  if (item.run) {
    item.run()
    return
  }
  if (item.to) await router.push(item.to).catch(() => {})
}

const loadData = async () => {
  if (Date.now() - loadedAt < 60_000) return
  loading.value = true
  const [siteRes, edgeRes] = await Promise.allSettled([fetchSites(), fetchServers()])
  if (siteRes.status === 'fulfilled') sites.value = Array.isArray(siteRes.value) ? siteRes.value : siteRes.value?.items || []
  if (edgeRes.status === 'fulfilled') edges.value = Array.isArray(edgeRes.value) ? edgeRes.value : edgeRes.value?.items || []
  loadedAt = Date.now()
  loading.value = false
}

let returnFocusTo = null

watch(
  () => palette.state.open,
  (open) => {
    if (!open) {
      // Give focus back to what opened the palette (search button, a link...)
      // unless something else has already taken it, e.g. after navigating.
      const target = returnFocusTo
      returnFocusTo = null
      nextTick(() => {
        const active = document.activeElement
        // The overlay may still be leaving (transition), so focus inside it counts as lost.
        const lost = !active || active === document.body || !active.isConnected || Boolean(active.closest('.cmdk-overlay'))
        if (lost && target?.isConnected) target.focus({ preventScroll: true })
      })
      return
    }
    returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
    query.value = ''
    active.value = 0
    void loadData()
    nextTick(() => inputRef.value?.focus())
  },
)

const isTypingTarget = (el) =>
  el && (el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName))

const onGlobalKeydown = (event) => {
  if ((event.metaKey || event.ctrlKey) && !event.altKey && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    palette.toggle()
    return
  }
  if (event.key === '/' && !palette.state.open && !isTypingTarget(document.activeElement)) {
    event.preventDefault()
    palette.open()
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown))
</script>

<style scoped>
.cmdk-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  padding: 12vh 16px 16px;
  background: color-mix(in srgb, #000 55%, transparent);
  backdrop-filter: blur(3px);
}

.cmdk {
  width: min(640px, 100%);
  max-height: min(560px, 76vh);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--app-border-strong);
  border-radius: 14px;
  background: var(--app-surface-solid, var(--app-surface));
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45), 0 0 0 1px color-mix(in srgb, var(--app-accent) 12%, transparent);
}

.cmdk-search {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 16px;
  border-bottom: 1px solid var(--app-border);
}

.cmdk-search svg {
  width: 18px;
  height: 18px;
  flex: none;
  color: var(--app-label);
}

.cmdk-search input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--app-heading);
  font: inherit;
  font-size: 15px;
}

/* Doubled class: must outrank the global input:not(...):focus ring in refresh.css. */
.cmdk .cmdk-search input.cmdk-input.cmdk-input:focus,
.cmdk .cmdk-search input.cmdk-input.cmdk-input:focus-visible {
  outline: none !important;
  border: 0 !important;
  box-shadow: none !important;
}

.cmdk-search input::placeholder {
  color: var(--app-label);
}

.cmdk-list {
  flex: 1;
  overflow-y: auto;
  padding: 6px 8px 8px;
}

.cmdk-group {
  margin: 10px 8px 4px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: var(--tracking-label, 0.045em);
  text-transform: uppercase;
  color: var(--app-label);
}

.cmdk-empty {
  margin: 0;
  padding: 28px 12px;
  text-align: center;
  font-size: 13px;
  color: var(--app-label);
}

.cmdk-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--app-heading);
  text-align: left;
  cursor: pointer;
  font: inherit;
}

.cmdk-item.active {
  background: color-mix(in srgb, var(--app-accent) 12%, transparent);
}

.cmdk-item__icon {
  width: 30px;
  height: 30px;
  flex: none;
  display: grid;
  place-items: center;
  border-radius: 8px;
  border: 1px solid var(--app-border);
  background: var(--app-surface-muted);
  color: var(--app-label);
}

.cmdk-item__icon svg {
  width: 16px;
  height: 16px;
}

.cmdk-item__icon.tone-accent {
  color: var(--app-accent);
  border-color: color-mix(in srgb, var(--app-accent) 35%, var(--app-border));
}

.cmdk-item__icon.tone-site {
  color: var(--dorian-l7, #b08cf0);
}

.cmdk-item__icon.tone-edge {
  color: var(--dorian-l4, #5b9df0);
}

.cmdk-item__text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.cmdk-item__text strong {
  font-size: 13.5px;
  font-weight: 550;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cmdk-item__text small {
  font-size: 12px;
  color: var(--app-label);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cmdk-item__badge {
  flex: none;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  border: 1px solid var(--app-border);
  color: var(--app-label);
}

.cmdk-item__enter {
  flex: none;
  font-size: 13px;
  color: var(--app-label);
  opacity: 0;
}

.cmdk-item.active .cmdk-item__enter {
  opacity: 1;
}

.cmdk-foot {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 9px 14px;
  border-top: 1px solid var(--app-border);
  font-size: 11.5px;
  color: var(--app-label);
  background: var(--app-surface-muted);
}

.cmdk-foot__right {
  margin-left: auto;
}

kbd,
.cmdk-kbd {
  display: inline-block;
  min-width: 18px;
  margin-right: 3px;
  padding: 1px 5px;
  border: 1px solid var(--app-border-strong);
  border-bottom-width: 2px;
  border-radius: 5px;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  line-height: 1.5;
  text-align: center;
  color: var(--app-label);
  background: var(--app-surface);
}

.cmdk-fade-enter-active,
.cmdk-fade-leave-active {
  transition: opacity var(--dur-fast, 120ms) ease;
}

.cmdk-fade-enter-active .cmdk,
.cmdk-fade-leave-active .cmdk {
  transition: transform var(--dur-base, 180ms) var(--ease-out, ease);
}

.cmdk-fade-enter-from,
.cmdk-fade-leave-to {
  opacity: 0;
}

.cmdk-fade-enter-from .cmdk {
  transform: translateY(-8px) scale(0.98);
}

@media (max-width: 640px) {
  .cmdk-overlay {
    padding-top: 8vh;
  }

  .cmdk-foot span:not(.cmdk-foot__right) {
    display: none;
  }
}

/* Touch screens have no keyboard hints to show. */
@media (hover: none) and (pointer: coarse) {
  .cmdk-foot {
    display: none;
  }
}
</style>
