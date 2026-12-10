<template>
  <div class="dashboard-view license-view">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h2>Services</h2>
        <p>Your active edge and site protection — renew, cancel, or open billing history for each service.</p>
      </div>
      <div class="dash-topbar__right">
        <router-link class="ord-cta-btn license-head-btn" :to="{ name: 'order-new' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New order
        </router-link>
        <router-link class="secondary-btn license-head-btn" :to="{ name: 'order-new', query: { addon: '1' } }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add-on
        </router-link>
        <AppTopbarActions />
      </div>
    </header>

    <LicenseInventoryPanel />
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import LicenseInventoryPanel from '../LicenseInventoryPanel.vue'
import { useAuth } from '@/stores/auth'

const auth = useAuth()
const route = useRoute()
const router = useRouter()

// By-hand tier changes moved to Edges → ⋯ → Change tier (no charge). Old links
// (?tab=override, ?server=<id>) still land on the right edge for admins.
onMounted(() => {
  const isAdmin = String(auth.state.user?.role || '').toLowerCase() === 'admin'
  const { server, tab } = route.query
  if (!isAdmin || (server == null && tab !== 'override')) return
  void router.replace({ name: 'server-list', query: server != null ? { license: String(server) } : {} })
})
</script>

<style scoped>
.license-head-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  white-space: nowrap;
}

.license-head-btn svg {
  width: 14px;
  height: 14px;
  flex: none;
}

.license-view {
  max-width: 1680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
</style>
