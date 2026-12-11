<template>
  <div class="dashboard-view docs-shell">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h2>Docs</h2>
        <p>Deploy edges, protect any website, API, stream or TCP/UDP service, and read what happened.</p>
      </div>
      <div class="dash-topbar__right">
        <AppTopbarActions />
      </div>
    </header>

    <div class="docs-shell__body">
      <aside class="docs-sidebar dash-panel" :class="{ 'is-open': navOpen }" aria-label="Documentation">
        <button
          type="button"
          class="docs-sidebar__toggle"
          :aria-expanded="navOpen"
          @click="navOpen = !navOpen"
        >
          <span>Topics</span>
          <strong>{{ currentTopicTitle }}</strong>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6l4 4 4-4" /></svg>
        </button>
        <div class="docs-sidebar__search">
          <label class="sr-only" for="docs-nav-search">Filter docs</label>
          <input
            id="docs-nav-search"
            v-model.trim="query"
            type="search"
            class="dash-input"
            placeholder="Filter topics…"
            autocomplete="off"
          />
        </div>

        <nav class="docs-sidebar__nav">
          <template v-for="group in filteredNav" :key="group.group">
            <p class="docs-sidebar__group">{{ group.group }}</p>
            <RouterLink
              v-for="item in group.items"
              :key="item.name"
              class="docs-sidebar__link"
              :class="{ active: route.name === item.name }"
              :to="{ name: item.name }"
            >
              {{ item.title }}
            </RouterLink>
          </template>
          <p v-if="!filteredNav.length" class="docs-sidebar__empty">No matching topics.</p>
        </nav>
      </aside>

      <div class="docs-shell__main">
        <article class="dash-panel docs-shell__article">
          <RouterView />
        </article>

        <nav v-if="prev || next" class="docs-pager" aria-label="Adjacent docs">
          <RouterLink
            v-if="prev"
            class="docs-pager__card docs-pager__card--prev"
            :to="{ name: prev.name }"
          >
            <span class="docs-pager__label">Previous</span>
            <span class="docs-pager__title">{{ prev.title }}</span>
          </RouterLink>
          <span v-else class="docs-pager__spacer" />
          <RouterLink
            v-if="next"
            class="docs-pager__card docs-pager__card--next"
            :to="{ name: next.name }"
          >
            <span class="docs-pager__label">Next</span>
            <span class="docs-pager__title">{{ next.title }}</span>
          </RouterLink>
        </nav>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import { docsAdjacent, docsNav } from '@/data/docsNav'
import '@/assets/styles/docs.css'

const route = useRoute()
const query = ref('')

const filteredNav = computed(() => {
  const q = query.value.toLowerCase()
  if (!q) return docsNav
  return docsNav
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        const blob = `${item.title} ${item.description} ${item.keywords}`.toLowerCase()
        return blob.includes(q)
      }),
    }))
    .filter((group) => group.items.length)
})

// Phones: the topic list collapses behind a "Topics" button.
const navOpen = ref(false)
const currentTopicTitle = computed(() => {
  for (const group of docsNav) {
    const hit = group.items.find((item) => item.name === route.name)
    if (hit) return hit.title
  }
  return 'Overview'
})
watch(() => route.name, () => { navOpen.value = false })

const adjacent = computed(() => docsAdjacent(route.name))
const prev = computed(() => adjacent.value.prev)
const next = computed(() => adjacent.value.next)

const scrollToHash = async () => {
  if (typeof window === 'undefined') return
  await nextTick()
  const id = route.hash ? decodeURIComponent(route.hash.slice(1)) : ''
  let target = id ? document.getElementById(id) : null
  for (let attempt = 0; id && !target && attempt < 20; attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 50))
    target = document.getElementById(id)
  }
  if (target) {
    target.scrollIntoView({ block: 'start' })
    return
  }
  document.querySelector('.view-content')?.scrollTo({ top: 0 })
  window.scrollTo({ top: 0 })
}

watch(() => route.fullPath, scrollToHash)
onMounted(scrollToHash)
</script>

<style scoped>
.docs-shell {
  max-width: 1680px;
  margin: 0 auto;
}

.docs-shell__body {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 14px;
  align-items: start;
}

.docs-sidebar {
  position: sticky;
  top: 12px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: calc(100vh - 28px);
  overflow: auto;
}

.docs-sidebar__search .dash-input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  height: 34px;
  padding: 0 10px;
  border: 0.5px solid var(--app-input-border, var(--app-border));
  border-radius: var(--radius-md);
  background: var(--app-input-bg, var(--app-surface));
  color: var(--app-text);
  font-size: var(--type-caption);
  outline: none;
}

.docs-sidebar__search .dash-input:focus {
  border-color: var(--app-accent);
  box-shadow: 0 0 0 3px var(--app-accent-soft);
}

.docs-sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.docs-sidebar__group {
  margin: 12px 0 4px;
  padding: 0 10px;
  font-family: var(--font-label);
  font-size: var(--type-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.docs-sidebar__group:first-child {
  margin-top: 0;
}

.docs-sidebar__link {
  display: block;
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  font-size: var(--type-caption);
  font-weight: 500;
  color: var(--app-text-muted);
  text-decoration: none;
  line-height: 1.35;
}

.docs-sidebar__link:hover {
  color: var(--app-text);
  background: var(--app-surface-hover, var(--app-surface-muted));
}

.docs-sidebar__link.active {
  color: var(--app-heading);
  background: var(--app-accent-soft);
  font-weight: 600;
}

.docs-sidebar__empty {
  margin: 8px 10px;
  font-size: var(--type-caption);
  color: var(--app-text-muted);
}

.docs-shell__main {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.docs-shell__article {
  padding: 22px 24px 28px;
  min-height: 420px;
}

.docs-pager {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.docs-pager__spacer {
  display: block;
}

.docs-pager__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
  text-decoration: none;
  color: inherit;
  transition: border-color 0.15s ease;
}

.docs-pager__card:hover {
  border-color: var(--app-accent);
}

.docs-pager__card--next {
  text-align: right;
  justify-self: stretch;
}

.docs-pager__label {
  font-family: var(--font-label);
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.docs-pager__title {
  font-size: var(--type-base);
  font-weight: 600;
  color: var(--app-heading);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 960px) {
  .docs-shell__body {
    grid-template-columns: 1fr;
  }

  .docs-sidebar {
    position: static;
    max-height: none;
  }

  .docs-sidebar__nav {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }

  .docs-sidebar__group {
    width: 100%;
    margin-top: 8px;
  }

  .docs-pager {
    grid-template-columns: 1fr;
  }

  .docs-pager__card--next {
    text-align: left;
  }

  .docs-shell__article {
    padding: 16px;
  }
}
</style>
