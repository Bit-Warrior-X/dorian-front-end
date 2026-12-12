<template>
  <div class="dashboard-view l7guard-view">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h1>L7 Guard</h1>
        <p>
          Blocks client IPs that abuse HTTP on an edge, for every site it serves. Each edge has its own settings;
          changes apply within about 10 seconds, without reloading the proxy.
        </p>
      </div>
      <div class="dash-topbar__right">
        <AppTopbarActions />
      </div>
    </header>

    <div class="dash-filterbar">
      <div class="dash-filter-field">
        <label for="l7guard-edge">Edge</label>
        <select
          id="l7guard-edge"
          class="dash-select"
          :value="selectedId == null ? '' : String(selectedId)"
          :disabled="!edges.length"
          @change="pick($event.target.value)"
        >
          <option disabled value="">{{ loaded && !edges.length ? 'No edges with L7' : 'Select an edge' }}</option>
          <option v-for="edge in edges" :key="edge.id" :value="String(edge.id)">
            {{ edge.name || edge.ip || `Edge #${edge.id}` }}
          </option>
        </select>
      </div>
      <RouterLink
        v-if="selected"
        class="l7guard-view__edge-link"
        :to="{ name: 'server-settings', query: { server: String(selected.id) } }"
      >
        Configure edge
      </RouterLink>
    </div>

    <p v-if="loadError" class="dash-panel l7guard-view__note l7guard-view__note--error" role="alert">{{ loadError }}</p>
    <p v-else-if="loaded && !edges.length" class="dash-panel l7guard-view__note">
      None of your edges has an L7 license. L7 Guard runs in the edge's HTTP proxy, so it needs L7 or Unified.
    </p>
    <p v-else-if="selected && !licenseValid" class="dash-panel l7guard-view__note l7guard-view__note--warn">
      {{ l7LicenseBlockMessage(selected) }}
    </p>

    <L7GuardPanel v-if="selected && licenseValid" :key="`l7-guard-${selected.id}`" :server-id="selected.id" hide-header />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import L7GuardPanel from './L7GuardPanel.vue'
import { fetchServers } from '@/api/servers'
import { isL7LicenseValid, isLayerIncluded, l7LicenseBlockMessage } from '@/utils/serverLayerStatus'

const route = useRoute()
const router = useRouter()

const edges = ref([])
const loaded = ref(false)
const loadError = ref('')
const selectedId = ref(null)

const selected = computed(() => edges.value.find((edge) => Number(edge.id) === selectedId.value) || null)
const licenseValid = computed(() => isL7LicenseValid(selected.value))

const queryId = () => {
  const raw = Array.isArray(route.query.server) ? route.query.server[0] : route.query.server
  const id = Number(raw)
  return raw != null && String(raw).trim() !== '' && Number.isFinite(id) ? id : null
}

const pick = (value) => {
  const id = Number(value)
  if (!Number.isFinite(id)) return
  selectedId.value = id
  if (queryId() !== id) void router.replace({ query: { ...route.query, server: String(id) } })
}

const load = async () => {
  try {
    const data = await fetchServers()
    // L7 Guard lives in the edge's HTTP proxy, so only edges whose license includes L7 can use it.
    edges.value = (Array.isArray(data) ? data : []).filter((edge) => isLayerIncluded(edge, 'l7'))
    loadError.value = ''
  } catch (error) {
    edges.value = []
    loadError.value = error?.message || 'Edges could not be loaded. Please try again.'
  } finally {
    loaded.value = true
  }
  const requested = queryId()
  if (requested != null && edges.value.some((edge) => Number(edge.id) === requested)) selectedId.value = requested
  else if (edges.value.length) pick(edges.value[0].id)
}

watch(
  () => route.query.server,
  () => {
    const id = queryId()
    if (id != null && id !== selectedId.value && edges.value.some((edge) => Number(edge.id) === id)) selectedId.value = id
  },
)

onMounted(load)
</script>

<style scoped>
.l7guard-view {
  max-width: 1680px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.l7guard-view__edge-link {
  margin-left: auto;
  align-self: center;
  font-size: 13px;
  color: var(--dorian-viper-400, var(--app-accent));
  text-decoration: none;
}

.l7guard-view__edge-link:hover {
  text-decoration: underline;
}

.l7guard-view__note {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--app-text-secondary);
}

.l7guard-view__note--warn {
  color: var(--dorian-warn, #e0a83f);
}

.l7guard-view__note--error {
  color: var(--dorian-danger, #e15241);
}
</style>
