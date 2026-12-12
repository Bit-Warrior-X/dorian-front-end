<template>
  <div class="main-page">
    <!-- Keyboard users: jump past the sidebar straight to the page. -->
    <a class="skip-link" href="#main-content" @click.prevent="focusMainContent">Skip to content</a>
    <!-- Overlay for mobile -->
    <div v-if="isPanelOpen" class="overlay" @click="togglePanel"></div>
    
    <!-- Left Panel -->
    <aside :class="['left-panel', { 'panel-hidden': !isPanelOpen }]">
      <div class="panel-header">
        <div class="panel-brand">
          <DorianBrandMark size="sm" wordmark wordmark-class="panel-header__wordmark" />
          <span class="panel-brand__sub">CDN</span>
        </div>
        <button class="panel-toggle-btn" type="button" @click="togglePanel" title="Collapse sidebar">
          <svg aria-hidden="true" focusable="false" v-if="isPanelOpen" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="15 18 9 12 15 6"></polyline>
          </svg>
          <svg aria-hidden="true" focusable="false" v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </div>
      <nav class="panel-nav" aria-label="Primary">
        <ul class="nav-list">
          <li class="nav-group-label" aria-hidden="true">Network</li>
          <li :class="['nav-item', isRouteActive('dashboard') ? 'active' : '']">
            <RouterLink to="/app/dashboard">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="7" height="9" x="3" y="3" rx="1"></rect>
                  <rect width="7" height="5" x="14" y="3" rx="1"></rect>
                  <rect width="7" height="9" x="14" y="12" rx="1"></rect>
                  <rect width="7" height="5" x="3" y="16" rx="1"></rect>
                </svg>
              </span>
              <span>Overview</span>
            </RouterLink>
          </li>
          <li :class="['nav-item', isServersRoute ? 'active' : '']">
            <RouterLink to="/app/servers/list">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect>
                  <rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect>
                  <line x1="6" x2="6.01" y1="6" y2="6"></line>
                  <line x1="6" x2="6.01" y1="18" y2="18"></line>
                </svg>
              </span>
              <span>Edges</span>
            </RouterLink>
          </li>
          <li :class="['nav-item', isSitesRoute ? 'active' : '']">
            <RouterLink to="/app/sites/list">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"></path>
                  <path d="M2 12h20"></path>
                </svg>
              </span>
              <span>Sites</span>
            </RouterLink>
          </li>

          <li class="nav-group-label" aria-hidden="true">Security</li>
          <li :class="['nav-item', isRouteActive('waf-rules') ? 'active' : '']">
            <RouterLink to="/app/waf">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
                  <path d="m9 12 2 2 4-4"></path>
                </svg>
              </span>
              <span>WAF rules</span>
            </RouterLink>
          </li>
          <li :class="['nav-item', isRouteActive('l7-guard') ? 'active' : '']">
            <RouterLink to="/app/l7-guard">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path>
                  <path d="M12 8v4"></path>
                  <path d="M12 16h.01"></path>
                </svg>
              </span>
              <span>L7 Guard</span>
            </RouterLink>
          </li>

          <li class="nav-group-label" aria-hidden="true">Insights</li>
          <li :class="['nav-item', 'nav-item-parent', isDataAnalyticsOpen ? 'open' : '', isAnalyticsRoute ? 'active' : '']">
            <a href="#" @click.prevent="toggleDataAnalytics">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 3v18h18"></path>
                  <path d="M18 17V9"></path>
                  <path d="M13 17V5"></path>
                  <path d="M8 17v-3"></path>
                </svg>
              </span>
              <span>Analytics</span>
              <span class="nav-arrow">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </span>
            </a>
            <ul v-show="isDataAnalyticsOpen" class="nav-submenu">
              <template v-for="group in analyticsNavGroups" :key="group.id">
                <li class="nav-subgroup-label" aria-hidden="true">{{ group.label }}</li>
                <li
                  v-for="item in group.items"
                  :key="item.name"
                  :class="['nav-subitem', isRouteActive(item.name) ? 'active' : '']"
                >
                  <RouterLink :to="{ name: item.name }">
                    <span>{{ item.label }}</span>
                  </RouterLink>
                </li>
              </template>
            </ul>
          </li>

          <li class="nav-group-label" aria-hidden="true">Help</li>
          <li :class="['nav-item', isDocsRoute ? 'active' : '']">
            <RouterLink to="/app/docs">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"></path>
                  <path d="M8 7h6"></path>
                  <path d="M8 11h8"></path>
                </svg>
              </span>
              <span>Docs</span>
            </RouterLink>
          </li>
          <li class="nav-group-label" aria-hidden="true">Billing</li>
          <li :class="['nav-item', isOrdersRoute ? 'active' : '']">
            <RouterLink to="/app/orders">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"></path>
                  <path d="M3 6h18"></path>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
              </span>
              <span>Orders</span>
            </RouterLink>
          </li>
          <li :class="['nav-item', isLicenseRoute ? 'active' : '']">
            <RouterLink to="/app/license">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"></path>
                  <path d="M14 2v4a2 2 0 0 0 2 2h4"></path>
                  <path d="m9 15 2 2 4-4"></path>
                </svg>
              </span>
              <span>Services</span>
            </RouterLink>
          </li>
          <li class="nav-group-label" aria-hidden="true">Account</li>
          <li
            :class="['nav-item', 'nav-item-parent', isUsersOpen ? 'open' : '', isUsersRoute ? 'active' : '']"
          >
            <a href="#" @click.prevent="toggleUsers">
              <span class="nav-icon">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                  <circle cx="9" cy="7" r="4"></circle>
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>
                  <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                </svg>
              </span>
              <span>Account</span>
              <span class="nav-arrow">
                <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </span>
            </a>
            <ul v-show="isUsersOpen" class="nav-submenu">
              <li :class="['nav-subitem', isRouteActive('users-information') ? 'active' : '']">
                <RouterLink to="/app/users/information">Profile</RouterLink>
              </li>
              <li :class="['nav-subitem', isRouteActive('users-webhooks') ? 'active' : '']">
                <RouterLink to="/app/users/webhooks">Webhooks</RouterLink>
              </li>
              <li v-if="isAdmin" :class="['nav-subitem', isRouteActive('users') ? 'active' : '']">
                <RouterLink to="/app/users/list">Team</RouterLink>
              </li>
              <li v-if="isAdmin" :class="['nav-subitem', isRouteActive('users-history') ? 'active' : '']">
                <RouterLink to="/app/users/history">Audit log</RouterLink>
              </li>
            </ul>
          </li>
        </ul>
      </nav>
      <div class="panel-footer">
        <div class="panel-status">
          <span class="panel-status__dot" aria-hidden="true"></span>
          <span>Edge network live</span>
        </div>
        <button type="button" @click="handleLogout" class="logout-button">
          <span class="nav-icon">
            <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
              <polyline points="16 17 21 12 16 7"></polyline>
              <line x1="21" y1="12" x2="9" y2="12"></line>
            </svg>
          </span>
          <span>Sign out</span>
        </button>
      </div>
    </aside>

    <!-- Right Main View -->
    <main id="main-content" ref="mainContentRef" tabindex="-1" :class="['main-view', { 'main-view-expanded': !isPanelOpen }]">
      <!-- Floating toggle button when panel is hidden -->
      <button 
        v-if="!isPanelOpen" 
        class="floating-toggle-btn" 
        type="button"
        @click="togglePanel"
        title="Show menu"
        aria-label="Show menu"
      >
        <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
          <line x1="3" y1="12" x2="21" y2="12"></line>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <line x1="3" y1="18" x2="21" y2="18"></line>
        </svg>
      </button>
      
      <NotificationToastStack />
      <header v-if="!hideShellTopbar" class="view-header app-topbar">
        <div class="app-topbar__left">
          <div class="app-topbar__titles">
            <h1 class="info-hint-heading">
              <span>{{ currentViewTitle }}</span>
              <InfoHint
                v-if="currentViewDescription"
                :text="currentViewDescription"
                :aria-label="`${currentViewTitle} help`"
              />
            </h1>
          </div>
        </div>
        <AppTopbarActions />
      </header>
      <div class="view-content">
        <LicenseStatusBanner />
        <RouterView />
      </div>
    </main>
    <AttackAlertHost />
    <CommandPalette />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { logout } from '@/api/auth'
import { useAuth } from '@/stores/auth'
import AppTopbarActions from './AppTopbarActions.vue'
import AttackAlertHost from './AttackAlertHost.vue'
import CommandPalette from './CommandPalette.vue'
import DorianBrandMark from './DorianBrandMark.vue'
import InfoHint from './InfoHint.vue'
import LicenseStatusBanner from './LicenseStatusBanner.vue'
import NotificationToastStack from './NotificationToastStack.vue'
import { analyticsNavGroups, shellTopbarHiddenRouteNames } from '@/utils/analyticsNav'

const auth = useAuth()
const route = useRoute()
const router = useRouter()

// Up to 1024px the sidebar is a drawer over the page, so tablets get the full
// width for tables; it starts closed and closes after navigating.
const isMobileViewport = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(max-width: 1024px)').matches
const isPanelOpen = ref(!isMobileViewport())
const isDataAnalyticsOpen = ref(false)
const isUsersOpen = ref(false)

const isServersRoute = computed(
  () => route.meta?.section === 'servers' || route.path.startsWith('/app/servers')
)
const isSitesRoute = computed(
  () => route.meta?.section === 'sites' || route.path.startsWith('/app/sites')
)
const isUsersRoute = computed(
  () => route.meta?.section === 'users' || route.path.startsWith('/app/users')
)
const isAnalyticsRoute = computed(
  () =>
    route.meta?.section === 'analytics' ||
    route.path.startsWith('/app/analytics')
)
const isDocsRoute = computed(
  () => route.meta?.section === 'docs' || route.path.startsWith('/app/docs')
)

const isRouteActive = (name) => route.name === name
const isOrdersRoute = computed(() => ['orders', 'order-new', 'order-detail', 'order-edit'].includes(route.name))
const isLicenseRoute = computed(() => ['server-license', 'license-history'].includes(route.name))
/** Pages that render theme/user controls in their own dash-topbar. */
const hideShellTopbar = computed(
  () =>
    Boolean(route.meta?.hideShellTopbar) ||
    shellTopbarHiddenRouteNames.includes(route.name) ||
    isDocsRoute.value
)

const mainContentRef = ref(null)
const focusMainContent = () => {
  mainContentRef.value?.focus({ preventScroll: true })
}

const currentViewTitle = computed(() => route.meta?.title || 'Overview')
const currentViewDescription = computed(() => String(route.meta?.description || '').trim())
const isAdmin = computed(
  () => String(auth.state.user?.role || '').toLowerCase() === 'admin'
)

watch(
  () => route.path,
  () => {
    if (isMobileViewport()) isPanelOpen.value = false
    if (isUsersRoute.value) {
      isUsersOpen.value = true
    }
    if (isAnalyticsRoute.value) {
      isDataAnalyticsOpen.value = true
    }
  },
  { immediate: true }
)

const toggleDataAnalytics = () => {
  isDataAnalyticsOpen.value = !isDataAnalyticsOpen.value
}

const toggleUsers = () => {
  isUsersOpen.value = !isUsersOpen.value
}

const togglePanel = () => {
  isPanelOpen.value = !isPanelOpen.value
}

const handleLogout = async () => {
  await logout('manual')
  auth.clearSession()
  await router.replace('/login')
}
</script>


