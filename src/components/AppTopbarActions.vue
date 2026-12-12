<template>
  <div ref="rootRef" class="app-topbar-actions">
    <button
      type="button"
      class="app-topbar-search"
      :title="`Search and jump (${shortcut})`"
      aria-label="Search sites, edges and pages"
      @click="palette.open()"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="M20 20l-3.5-3.5" />
      </svg>
      <span class="app-topbar-search__label">Search or jump to…</span>
      <kbd class="app-topbar-search__kbd">{{ shortcut }}</kbd>
    </button>
    <AlarmBell />
    <ThemeToggleButton variant="icon-btn" />
    <div ref="userRef" class="app-topbar-user">
      <button
        class="app-topbar-avatar"
        type="button"
        :title="displayName"
        :aria-label="`Account menu for ${displayName}`"
        aria-haspopup="menu"
        :aria-expanded="isUserMenuOpen ? 'true' : 'false'"
        @click="toggleUserMenu"
      >
        {{ userInitials }}
      </button>
      <div v-if="isUserMenuOpen" class="app-topbar-menu" :style="userMenuStyle" role="menu" aria-label="Account">
        <div class="app-topbar-menu-head" role="none">
          <span class="app-topbar-menu-name">{{ displayName }}</span>
          <span v-if="userEmail && userEmail !== displayName" class="app-topbar-menu-email">{{ userEmail }}</span>
        </div>
        <button role="menuitem" class="app-topbar-menu-item" type="button" @click="goTo({ name: 'users-information' })">
          Profile
        </button>
        <button role="menuitem" class="app-topbar-menu-item" type="button" @click="goTo({ name: 'users-webhooks' })">
          Webhooks
        </button>
        <button role="menuitem" class="app-topbar-menu-item" type="button" @click="handleChangePassword">
          Change password
        </button>
        <div class="app-topbar-menu-sep" role="separator"></div>
        <button role="menuitem" class="app-topbar-menu-item app-topbar-menu-item--danger" type="button" @click="handleLogout">
          Sign out
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { phonePopoverStyle } from '@/utils/phonePopover'
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { logout } from '@/api/auth'
import { useAuth } from '@/stores/auth'
import { paletteShortcutLabel, useCommandPalette } from '@/stores/commandPalette'
import AlarmBell from './AlarmBell.vue'
import ThemeToggleButton from './ThemeToggleButton.vue'

const auth = useAuth()
const router = useRouter()
const rootRef = ref(null)
const palette = useCommandPalette()
const shortcut = paletteShortcutLabel()
const isUserMenuOpen = ref(false)
const userRef = ref(null)

const displayName = computed(() => auth.state.user?.name || auth.state.user?.email || 'User')
const userEmail = computed(() => String(auth.state.user?.email || ''))
const userInitials = computed(() => {
  const name = displayName.value.trim()
  if (!name) return 'U'
  if (name.includes('@')) return name[0].toUpperCase()
  const parts = name.split(' ').filter(Boolean)
  if (parts.length === 1) return parts[0][0].toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
})

const userMenuStyle = ref({})

const toggleUserMenu = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value
  if (isUserMenuOpen.value) userMenuStyle.value = phonePopoverStyle(userRef.value)
}

const closeUserMenu = () => {
  isUserMenuOpen.value = false
}

const handleLogout = async () => {
  closeUserMenu()
  await logout('manual')
  auth.clearSession()
  await router.replace('/login')
}

const goTo = async (to) => {
  closeUserMenu()
  await router.push(to)
}

const handleChangePassword = async () => {
  closeUserMenu()
  await router.push({ name: 'users-information', query: { focus: 'password' } })
}

// Escape closes the menu and returns focus to the avatar button.
const handleDocumentKeydown = (event) => {
  if (event.key !== 'Escape' || !isUserMenuOpen.value) return
  closeUserMenu()
  userRef.value?.querySelector('.app-topbar-avatar')?.focus()
}

const handleDocumentClick = (event) => {
  if (!rootRef.value?.contains(event.target)) {
    closeUserMenu()
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleDocumentKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleDocumentKeydown)
})
</script>

