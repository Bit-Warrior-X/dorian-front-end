<template>
  <div class="cfg-view site-cfg">
    <header class="cfg-topbar">
      <div class="cfg-topbar__left">
        <p class="cfg-kicker">Delivery</p>
        <h2 class="info-hint-heading">
          <span>Configure site</span>
          <InfoHint
            text="Select a hostname to manage origins, SSL, WAF, and edge traffic."
            aria-label="Configure site help"
          />
        </h2>
        <p v-if="loadedSite">Configuring {{ loadedSite.domain }}</p>
      </div>
      <div class="cfg-topbar__right">
        <div class="cfg-site-picker">
          <label for="site-settings-target">Site</label>
          <select
            id="site-settings-target"
            v-model="selectedSiteId"
            @change="onSiteSelected"
          >
            <option disabled value="">Select a site</option>
            <option v-for="site in siteOptions" :key="site.id" :value="String(site.id)">
              {{ site.domain }}
            </option>
          </select>
        </div>
      </div>
    </header>

    <div v-if="!selectedSiteId" class="cfg-empty">
      <h3 class="info-hint-heading">
        <span>Choose a site</span>
        <InfoHint
          text="Pick a hostname above to manage SSL, origins, WAF protection, and edge traffic."
          aria-label="Choose a site help"
        />
      </h3>
    </div>

    <template v-else>
      <section
        v-if="loadedSite"
        class="cfg-statusbar"
        :class="`cfg-statusbar--${siteActivityTone(loadedSite)}`"
        aria-label="Site status"
      >
        <span class="cfg-avatar" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="8.5" />
            <path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z" />
          </svg>
        </span>
        <div class="cfg-status-domain">
          <strong>{{ loadedSite.domain }}</strong>
          <span>{{ overviewSummary }}</span>
        </div>
        <div class="cfg-status-pills">
          <span
            class="cfg-activity"
            :class="`cfg-activity--${siteActivityTone(loadedSite)}`"
            :title="siteActivityTitle(loadedSite)"
          >
            <span class="cfg-activity__dot" aria-hidden="true"></span>
            {{ siteActivityLabel(loadedSite) }}
          </span>
          <span class="cfg-pill" :class="certStatusClass(loadedSite.certificateStatus)">
            SSL {{ formatCertStatus(loadedSite.certificateStatus) }}
          </span>
          <span v-if="loadedSite.wafName" class="cfg-pill cfg-pill--muted">
            WAF · {{ loadedSite.wafName }}
          </span>
          <span class="cfg-pill cfg-pill--muted">
            {{ assignedServers.length }} {{ assignedServers.length === 1 ? 'edge' : 'edges' }}
          </span>
        </div>
      </section>

      <nav class="cfg-tabs" aria-label="Configuration sections" role="tablist">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          type="button"
          role="tab"
          class="cfg-tab"
          :class="{ active: activeTab === tab.id }"
          :aria-selected="activeTab === tab.id"
          :title="tab.hint"
          :disabled="tab.id === 'waf' && !selectedSiteId"
          @click="onTabClick(tab.id)"
        >
          <svg class="cfg-tab__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <template v-if="tab.id === 'general'"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></template>
            <template v-else-if="tab.id === 'traffic'"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" /></template>
            <template v-else-if="tab.id === 'waf'"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /><path d="M9 12l2 2 4-4" /></template>
            <template v-else-if="tab.id === 'origin'"><rect x="4" y="4" width="16" height="6" rx="1.5" /><rect x="4" y="14" width="16" height="6" rx="1.5" /><path d="M8 7h.01M8 17h.01" /></template>
            <template v-else><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></template>
          </svg>
          <span class="cfg-tab__label">{{ tab.label }}</span>
        </button>
      </nav>

      <section class="cfg-panel">
        <div v-if="activeTab === 'general' && loadedSite" class="cfg-overview">
          <header class="cfg-head">
            <div class="cfg-head__copy">
              <span class="cfg-head__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h4l2.5-6 5 12 2.5-6h4" /></svg>
              </span>
              <div>
                <p class="cfg-head__kicker">Live</p>
                <h4>Overview</h4>
                <p class="cfg-head__desc">
                  Live traffic plus a summary of each tab — Delivery, Protect, Proxy Shield, Origin, and Certificates. Refreshes every 15 seconds.
                </p>
              </div>
            </div>
          </header>
          <div class="cfg-metrics">
            <article class="cfg-metric cfg-metric--signal">
              <span class="cfg-metric__label">Egress</span>
              <strong class="cfg-metric__value num">{{ formatLiveBandwidth(loadedSite.currentBandwidth) }}</strong>
              <span class="cfg-metric__hint">Latest L7 TX sample</span>
            </article>
            <article class="cfg-metric cfg-metric--ok">
              <span class="cfg-metric__label">Cache hit</span>
              <strong class="cfg-metric__value num">{{ hasCacheSamples ? formatCacheRatio(loadedSite.cacheRatio) : '—' }}</strong>
              <span class="cfg-metric__hint">{{ cacheHitMetricHint }}</span>
            </article>
            <article class="cfg-metric cfg-metric--l4">
              <span class="cfg-metric__label">Edges</span>
              <strong class="cfg-metric__value num">{{ assignedServers.length }}</strong>
              <span class="cfg-metric__hint">{{ edgesMetricHint }}</span>
            </article>
            <article class="cfg-metric cfg-metric--viper">
              <span class="cfg-metric__label">Updated</span>
              <strong class="cfg-metric__value cfg-metric__value--sm">{{ formatOverviewDate(loadedSite.updatedAt) }}</strong>
              <span class="cfg-metric__hint">Created {{ formatOverviewDate(loadedSite.createdAt) }}</span>
            </article>
          </div>

          <div class="cfg-sections">
            <section class="cfg-section">
              <div class="cfg-section__head">
                <div>
                  <h3>Delivery</h3>
                  <p>{{ deliverySectionHint }}</p>
                </div>
                <button class="cfg-btn" type="button" @click="onTabClick('traffic')">
                  Delivery
                </button>
              </div>
              <div v-if="overviewExtrasLoading" class="cfg-info-empty">Loading delivery settings…</div>
              <div v-else class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Cache rules</span>
                  <span class="cfg-detail__value">{{ deliverySummary.cacheRulesLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Compress</span>
                  <span class="cfg-detail__value">{{ deliverySummary.compressLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">HTTP ports</span>
                  <span class="cfg-detail__value">{{ deliverySummary.httpPortsLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">HTTPS ports</span>
                  <span class="cfg-detail__value">{{ deliverySummary.httpsPortsLabel }}</span>
                </div>
              </div>
            </section>

            <section class="cfg-section">
              <div class="cfg-section__head">
                <div>
                  <h3>Protection</h3>
                  <p>{{ wafSectionHint }}</p>
                </div>
                <button class="cfg-btn" type="button" @click="onTabClick('waf')">
                  Protect
                </button>
              </div>
              <div class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Profile</span>
                  <span class="cfg-detail__value">{{ protectionProfileLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Pack</span>
                  <span class="cfg-detail__value">
                    {{ loadedSite.wafName || 'Not assigned' }}
                    <span v-if="loadedSite.wafRole" class="role-pill" :class="wafRolePillClass(loadedSite.wafRole)">
                      {{ formatWafRole(loadedSite.wafRole) }}
                    </span>
                  </span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Site status</span>
                  <span class="cfg-detail__value">{{ isSiteEnabled(loadedSite) ? 'Enabled' : 'Disabled' }}</span>
                </div>
              </div>
            </section>

            <section class="cfg-section">
              <div class="cfg-section__head">
                <div>
                  <h3>Proxy Shield</h3>
                  <p :class="{ 'cfg-section__warn': shieldSectionWarn }">{{ shieldSectionHint }}</p>
                </div>
                <button class="cfg-btn" type="button" @click="openShield">
                  Open Shield
                </button>
              </div>
              <div v-if="overviewExtrasLoading" class="cfg-info-empty">Loading shield settings…</div>
              <div v-else class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Add-on</span>
                  <span class="cfg-detail__value">{{ shieldAddonLabel(overviewExtras.shieldSettings) }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Attack mode</span>
                  <span class="cfg-detail__value">{{ shieldSummary.attackModeLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Smart detection</span>
                  <span class="cfg-detail__value">{{ shieldSummary.smartModeLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Layers</span>
                  <span class="cfg-detail__value" :class="{ 'cfg-section__warn': shieldSummary.layersWarn }">
                    {{ shieldSummary.layersLabel }}
                  </span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Refused (24h)</span>
                  <span class="cfg-detail__value">
                    <RouterLink
                      class="cfg-detail__link"
                      :to="{ name: 'shield-analytics', query: { siteId: String(loadedSite.id) } }"
                    >
                      {{ shieldSummary.refusedLabel }}
                    </RouterLink>
                  </span>
                </div>
              </div>
            </section>

            <section class="cfg-section">
              <div class="cfg-section__head">
                <div>
                  <h3>Origin</h3>
                  <p>{{ originSectionHint }}</p>
                </div>
                <button class="cfg-btn" type="button" @click="onTabClick('origin')">
                  Origin
                </button>
              </div>
              <div v-if="overviewExtrasLoading" class="cfg-info-empty">Loading origin routing…</div>
              <div v-else class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Upstream servers</span>
                  <span class="cfg-detail__value">{{ originSummary.upstreamsLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">HTTP routes</span>
                  <span class="cfg-detail__value">{{ originSummary.httpRoutesLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">HTTPS routes</span>
                  <span class="cfg-detail__value">{{ originSummary.httpsRoutesLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Domain</span>
                  <span class="cfg-detail__value">{{ loadedSite.domain || '—' }}</span>
                </div>
              </div>
            </section>

            <section class="cfg-section">
              <div class="cfg-section__head">
                <div>
                  <h3>SSL &amp; certificate</h3>
                  <p>{{ sslSectionHint }}</p>
                </div>
                <div class="cfg-section__actions">
                  <button
                    class="cfg-btn cfg-btn--primary"
                    type="button"
                    :disabled="!canRenewCert || isRenewingCert || isCertIssuing(loadedSite.certificateStatus)"
                    :title="renewCertHint"
                    @click="renewCert"
                  >
                    {{ renewCertLabel }}
                  </button>
                  <button class="cfg-btn" type="button" @click="onTabClick('certificate')">
                    Certificates
                  </button>
                </div>
              </div>
              <div class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Provider</span>
                  <span class="cfg-detail__value">{{ formatSslType(loadedSite.sslType) }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Status</span>
                  <span class="cfg-detail__value">
                    <span class="cfg-pill" :class="certStatusClass(loadedSite.certificateStatus)">
                      {{ formatCertStatus(loadedSite.certificateStatus) }}
                    </span>
                  </span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Expires</span>
                  <span class="cfg-detail__value">{{ formatCertExpiry(loadedSite.certificateExpiry) }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Source</span>
                  <span class="cfg-detail__value">{{ hasManualSsl(loadedSite) ? 'Manual upload' : 'Automatic / none' }}</span>
                </div>
                <div v-if="loadedSite.certificateError" class="cfg-detail cfg-detail--wide">
                  <span class="cfg-detail__label">Last error</span>
                  <span class="cfg-detail__value cfg-detail__value--error">{{ loadedSite.certificateError }}</span>
                </div>
              </div>
            </section>

            <section class="cfg-section cfg-section--wide">
              <div class="cfg-section__head">
                <div>
                  <h3>Assigned edges</h3>
                  <p>Select the edge nodes that accept traffic for this domain, then save.</p>
                </div>
                <div class="cfg-section__actions">
                  <button
                    class="cfg-btn cfg-btn--primary"
                    type="button"
                    :disabled="!edgesDirty || isSavingEdges"
                    @click="saveAssignedEdges"
                  >
                    {{ isSavingEdges ? 'Saving…' : 'Save edges' }}
                  </button>
                </div>
              </div>

              <div v-if="draftServerIds.length" class="cfg-edges">
                <button
                  v-for="serverId in draftServerIds"
                  :key="serverId"
                  type="button"
                  class="cfg-edge cfg-edge--chip"
                  :title="`Remove ${getServerLabelById(serverId)}`"
                  :disabled="isSavingEdges"
                  @click="removeDraftServer(serverId)"
                >
                  <span class="cfg-edge__dot" aria-hidden="true"></span>
                  <span>{{ getServerLabelById(serverId) }}</span>
                  <span class="cfg-edge__remove" aria-hidden="true">×</span>
                </button>
              </div>
              <p v-else class="cfg-info-empty">
                No edges assigned yet. Search below to attach one or more.
              </p>

              <div class="cfg-edge-picker" ref="edgePickerRef">
                <label class="cfg-edge-picker__label" for="overview-edge-search">Add edges</label>
                <div class="cfg-combobox" @click="toggleServerDropdown">
                  <input
                    id="overview-edge-search"
                    v-model="serverSearch"
                    type="text"
                    placeholder="Search and select edges"
                    :disabled="isSavingEdges"
                    @focus="openServerDropdown"
                    @click.stop
                  />
                  <span class="cfg-combobox__arrow" aria-hidden="true">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </span>
                  <div v-show="isServerDropdownOpen" class="cfg-combobox__menu" @click.stop>
                    <button
                      v-for="server in filteredAvailableServers"
                      :key="server.id"
                      type="button"
                      class="cfg-combobox__option"
                      @click="addDraftServer(server)"
                    >
                      {{ getServerLabel(server) }}
                    </button>
                    <div v-if="!filteredAvailableServers.length" class="cfg-combobox__empty">
                      No edges found
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <div v-else-if="activeTab === 'general'" class="cfg-panel-empty">
          <p>Loading site overview…</p>
        </div>

        <SiteOriginPanel
          v-else-if="activeTab === 'origin'"
          focus="origin"
          :site-id="selectedSiteId"
          @updated="onOriginUpdated"
        />

        <SiteOriginPanel
          v-else-if="activeTab === 'certificate'"
          focus="certificate"
          :site-id="selectedSiteId"
          @updated="onOriginUpdated"
        />

        <SiteProtectPanel
          v-else-if="activeTab === 'waf'"
          :key="`protect-${selectedSiteId}`"
          :site="loadedSite"
          :site-id="selectedSiteId"
          :focus-shield="focusShield"
          @updated="onOriginUpdated"
        />
        <TrafficPanel v-else-if="activeTab === 'traffic'" :site-id="selectedSiteId" />
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { fetchCacheRules } from '@/api/cacheRules'
import { fetchCompressSettings } from '@/api/compress'
import { fetchOriginRoutes } from '@/api/originRoutes'
import { fetchServers } from '@/api/servers'
import { fetchShieldDecisionSummary, fetchShieldOverview, fetchShieldSettings } from '@/api/shield'
import { shieldRefusalEntries } from '@/utils/shieldDecisions'
import { shieldAddonLabel } from '@/utils/shieldService'
import { fetchSite, fetchSites, renewSiteCertificate, updateSite } from '@/api/sites'
import { fetchSitePorts } from '@/api/sitePorts'
import { fetchUpstreamServers } from '@/api/upstreamServers'
import { notifyError, notifySuccess } from '@/utils/notify'
import { notifySiteEdgeSync } from '@/utils/siteEdgeSync'
import { certStatusClass, certStatusDetail, formatCertExpiry, formatCertStatus, isCertIssuing } from '@/utils/certificate'
import { PROTECTION_PROFILE_META, resolveSiteProtectionKey } from '@/utils/protectionProfiles'
import InfoHint from '../InfoHint.vue'
import SiteOriginPanel from './SiteOriginPanel.vue'
import SiteProtectPanel from './SiteProtectPanel.vue'
import TrafficPanel from './TrafficPanel.vue'
import '@/assets/styles/site-config.css'

const SETTINGS_TITLE = 'Site Settings'
const EDGES_TITLE = 'Assigned edges'

const route = useRoute()
const router = useRouter()

const siteOptions = ref([])
const selectedSiteId = ref('')
const loadedSite = ref(null)
const activeTab = ref('general')
const focusShield = ref(false)
const isRenewingCert = ref(false)

const serverOptions = ref([])
const draftServerIds = ref([])
const serverSearch = ref('')
const isServerDropdownOpen = ref(false)
const isSavingEdges = ref(false)
const edgePickerRef = ref(null)

const overviewExtrasLoading = ref(false)
const overviewExtras = ref({
  cacheRules: [],
  compress: null,
  ports: null,
  shieldSettings: null,
  shieldOverview: null,
  upstreams: [],
  originRoutes: null,
})

const tabs = [
  { id: 'general', label: 'Overview', hint: 'Live traffic and status' },
  { id: 'traffic', label: 'Delivery', hint: 'Cache, compression, and ports' },
  { id: 'waf', label: 'Protect', hint: 'WAF profile, Proxy Shield, and advanced rules' },
  { id: 'origin', label: 'Origin', hint: 'Hostname and port → origin routing' },
  { id: 'certificate', label: 'Certificates', hint: 'HTTPS for this domain' },
]

const serversById = computed(() => {
  const map = new Map()
  for (const server of serverOptions.value) {
    map.set(server.id, server)
  }
  return map
})

const getServerLabel = (server) =>
  server?.name || server?.ip || `Edge #${server?.id ?? ''}`

const getServerLabelById = (serverId) => {
  const fromOptions = serversById.value.get(serverId)
  if (fromOptions) return getServerLabel(fromOptions)
  const site = loadedSite.value
  const ids = site?.serverIds || []
  const names = site?.servers || []
  const index = ids.findIndex((id) => String(id) === String(serverId))
  if (index >= 0 && names[index]) return names[index]
  return `Edge #${serverId}`
}

const assignedServers = computed(() => {
  const site = loadedSite.value
  if (!site) return []
  const ids = site.serverIds || []
  return ids.map((id) => ({
    id,
    name: getServerLabelById(id),
  }))
})

const sortedIds = (ids) =>
  [...(ids || [])].map(Number).filter((id) => Number.isFinite(id)).sort((a, b) => a - b)

const edgesDirty = computed(() => {
  const current = sortedIds(loadedSite.value?.serverIds)
  const draft = sortedIds(draftServerIds.value)
  if (current.length !== draft.length) return true
  return current.some((id, index) => id !== draft[index])
})

const filteredAvailableServers = computed(() => {
  const selected = new Set(draftServerIds.value.map(Number))
  const query = serverSearch.value.trim().toLowerCase()
  return serverOptions.value.filter((server) => {
    if (selected.has(Number(server.id))) return false
    if (!query) return true
    return getServerLabel(server).toLowerCase().includes(query)
  })
})

const deliverySummary = computed(() => {
  const extras = overviewExtras.value
  const rules = Array.isArray(extras.cacheRules) ? extras.cacheRules : []
  const compress = extras.compress || {}
  const mimeKeys = ['css', 'html', 'js', 'audio', 'font', 'applications']
  const enabledMimes = mimeKeys.filter((key) => Boolean(compress[key]))
  const portServers = Array.isArray(extras.ports?.servers) ? extras.ports.servers : []
  const selectedHttp = []
  const selectedHttps = []
  for (const server of portServers) {
    const httpSelected = new Set((server.selectedHttpPortIds || []).map(Number))
    const httpsSelected = new Set((server.selectedHttpsPortIds || []).map(Number))
    for (const port of server.httpPorts || []) {
      if (httpSelected.has(Number(port.id))) selectedHttp.push(Number(port.port))
    }
    for (const port of server.httpsPorts || []) {
      if (httpsSelected.has(Number(port.id))) selectedHttps.push(Number(port.port))
    }
  }
  const routes = extras.originRoutes || {}
  const routePorts = (groups) =>
    (Array.isArray(groups) ? groups : []).flatMap((group) => (group.ports || []).map(Number))
  const uniq = (ports) => [...new Set(ports.filter((p) => Number.isFinite(p)))].sort((a, b) => a - b)
  const http = uniq([...selectedHttp, ...routePorts(routes.http)])
  const https = uniq([...selectedHttps, ...routePorts(routes.https)])
  return {
    cacheRulesLabel: rules.length === 0 ? 'None' : `${rules.length} rule${rules.length === 1 ? '' : 's'}`,
    compressLabel: enabledMimes.length
      ? enabledMimes.map((key) => key.toUpperCase()).join(', ')
      : 'Off',
    httpPortsLabel: http.length ? http.join(', ') : 'None',
    httpsPortsLabel: https.length ? https.join(', ') : 'None',
  }
})

const deliverySectionHint = computed(() => {
  if (overviewExtrasLoading.value) return 'Loading cache, compress, and listen ports…'
  const { cacheRulesLabel, compressLabel } = deliverySummary.value
  const rules = cacheRulesLabel === 'None' ? 'No cache rules' : cacheRulesLabel
  return `${rules} · Gzip ${compressLabel === 'Off' ? 'off' : 'on'}`
})

const formatShieldMode = (value, fallback = '—') => {
  const raw = String(value || '').trim().toLowerCase()
  if (!raw) return fallback
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

const shieldSummary = computed(() => {
  const settings = overviewExtras.value.shieldSettings || {}
  const layers = Array.isArray(overviewExtras.value.shieldOverview?.layers)
    ? overviewExtras.value.shieldOverview.layers
    : []
  const count = (state) => layers.filter((layer) => String(layer?.state || '').toLowerCase() === state).length
  const warn = count('warn')
  const refused = shieldRefusalEntries(overviewExtras.value.shieldDecisions).reduce((sum, [, c]) => sum + c, 0)
  return {
    attackModeLabel: formatShieldMode(settings.attackMode),
    smartModeLabel: formatShieldMode(settings.smartMode),
    layersLabel: layers.length
      ? `${count('ok')}/${layers.length} on${warn ? ` · ${warn} need attention` : ''}`
      : 'No status yet',
    layersWarn: warn > 0,
    refusedLabel: refused.toLocaleString(),
  }
})

const shieldSectionHint = computed(() => {
  if (overviewExtrasLoading.value) return 'Loading Proxy Shield layers…'
  const settings = overviewExtras.value.shieldSettings
  if (!settings) return 'Proxy Shield could not be loaded for this site.'
  if (settings.maintenanceMode) return 'Maintenance mode is on — visitors get 503.'
  if (settings.whitelistOnly) return 'Whitelist-only is on — only listed IPs get through.'
  if (!overviewExtras.value.shieldOverview?.edges?.length) return 'No edge assigned — Shield is not running.'
  const addon = settings.enabled ? `${shieldAddonLabel(settings)} add-on on` : 'Add-on off · general edge rules only'
  return `${addon} · Smart ${shieldSummary.value.smartModeLabel}`
})

const shieldSectionWarn = computed(() => {
  const settings = overviewExtras.value.shieldSettings
  if (overviewExtrasLoading.value || !settings) return false
  return Boolean(
    settings.maintenanceMode || settings.whitelistOnly || !overviewExtras.value.shieldOverview?.edges?.length,
  )
})

const countRouteGroups = (groups) => (Array.isArray(groups) ? groups.length : 0)

const originSummary = computed(() => {
  const upstreams = Array.isArray(overviewExtras.value.upstreams) ? overviewExtras.value.upstreams : []
  const routes = overviewExtras.value.originRoutes || {}
  const httpCount = countRouteGroups(routes.http)
  const httpsCount = countRouteGroups(routes.https)
  return {
    upstreamsLabel: upstreams.length
      ? `${upstreams.length} server${upstreams.length === 1 ? '' : 's'}`
      : 'None',
    httpRoutesLabel: httpCount ? `${httpCount} group${httpCount === 1 ? '' : 's'}` : 'None',
    httpsRoutesLabel: httpsCount ? `${httpsCount} group${httpsCount === 1 ? '' : 's'}` : 'None',
  }
})

const originSectionHint = computed(() => {
  if (overviewExtrasLoading.value) return 'Loading upstreams and port → origin maps…'
  return `${originSummary.value.upstreamsLabel} · HTTP ${originSummary.value.httpRoutesLabel}`
})

const isSiteEnabled = (site) => String(site?.status || '').toUpperCase() === 'ENABLE'

const siteActivityKey = (site) => {
  if (!isSiteEnabled(site)) return 'offline'
  if (Number(site?.currentBandwidth) > 0) return 'active'
  return 'idle'
}

const siteActivityLabel = (site) => {
  const key = siteActivityKey(site)
  if (key === 'active') return 'Active'
  if (key === 'idle') return 'Idle'
  return 'Offline'
}

const siteActivityTone = (site) => siteActivityKey(site)

const siteActivityTitle = (site) => {
  const key = siteActivityKey(site)
  if (key === 'active') return 'Enabled and currently serving live L7 egress'
  if (key === 'idle') return 'Enabled, but no live egress in the latest sample'
  return 'Site is disabled'
}

const overviewSummary = computed(() => {
  const site = loadedSite.value
  if (!site) return ''
  const enabled = isSiteEnabled(site)
  const edges = assignedServers.value.length
  const waf = site.wafName ? `protected by ${site.wafName}` : 'without an assigned WAF rule'
  const edgeText =
    edges === 0
      ? 'not assigned to any edges yet'
      : edges === 1
        ? 'served by 1 edge'
        : `served by ${edges} edges`
  return `${enabled ? 'Enabled' : 'Disabled'} · ${edgeText} · ${waf}`
})

const edgesMetricHint = computed(() => {
  const names = assignedServers.value.map((server) => server.name).filter(Boolean)
  if (!names.length) return 'No edges assigned'
  if (names.length <= 2) return names.join(' · ')
  return `${names.slice(0, 2).join(' · ')} +${names.length - 2} more`
})

const hasCacheSamples = computed(() => {
  const site = loadedSite.value
  if (!site) return false
  return Number(site.cacheHitCount || 0) + Number(site.cacheMissCount || 0) + Number(site.cacheBypassCount || 0) > 0
})

const cacheHitMetricHint = computed(() => {
  const site = loadedSite.value
  if (!site) return 'Latest L7 cache sample'
  const hit = Number(site.cacheHitCount || 0)
  const miss = Number(site.cacheMissCount || 0)
  const bypass = Number(site.cacheBypassCount || 0)
  if (hit + miss + bypass <= 0) return 'No cacheable responses yet'
  return `${hit.toLocaleString()} hit · ${miss.toLocaleString()} miss · ${bypass.toLocaleString()} bypass`
})

const sslSectionHint = computed(() => {
  const site = loadedSite.value
  if (!site) return ''
  if (site.certificateError) return site.certificateError
  return certStatusDetail(site.certificateStatus)
})

const wafSectionHint = computed(() => {
  const site = loadedSite.value
  if (!site?.wafName) return 'Choose a protection profile to filter malicious HTTP requests.'
  const key = resolveSiteProtectionKey(site)
  if (key === 'custom') return 'Using a custom rule set dedicated to this site.'
  if (key === 'off') return 'Protection is off — traffic is not filtered by WAF rules.'
  return 'Using a shared protection profile. Quick tuning or Advanced edits create a site-specific copy.'
})

const protectionProfileLabel = computed(() => {
  const site = loadedSite.value
  if (!site) return '—'
  const key = resolveSiteProtectionKey(site)
  if (key === 'custom') return 'Custom'
  const meta = PROTECTION_PROFILE_META.find((item) => item.key === key)
  return meta?.label || site.wafName || '—'
})

const formatOverviewDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

const formatCacheRatio = (value) => {
  const ratio = Number(value)
  if (!Number.isFinite(ratio) || ratio < 0) return '0%'
  // Athens / live metrics use 0–1; legacy site forms may store 0–100.
  const pct = ratio <= 1 ? ratio * 100 : ratio
  return `${pct.toFixed(pct % 1 === 0 ? 0 : 1)}%`
}

const formatLiveBandwidth = (kbps) => {
  const value = Number(kbps || 0)
  if (!Number.isFinite(value) || value <= 0) return '0 Kbps'
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} Gbps`
  if (value >= 1024) return `${(value / 1024).toFixed(1)} Mbps`
  return `${Math.round(value)} Kbps`
}

const formatSslType = (value) => {
  const map = {
    none: 'Not Configured',
    letsencrypt: "Let's Encrypt",
    zerossl: 'ZeroSSL',
    googletrust: 'Google Trust',
    custom: 'Manual Configuration',
    managed: 'Managed',
  }
  return map[String(value || 'none').toLowerCase()] || String(value || '—')
}

const formatWafRole = (role) =>
  String(role || '').toLowerCase() === 'predefined' ? 'Predefined' : 'Custom'

const wafRolePillClass = (role) =>
  String(role || '').toLowerCase() === 'predefined' ? 'role-pill--predefined' : 'role-pill--custom'

const hasManualSsl = (site) =>
  String(site?.sslType || '').toLowerCase() === 'custom'
    && Boolean(String(site?.sslCert || '').trim())

const canRenewCert = computed(() =>
  String(loadedSite.value?.sslType || '').toLowerCase() === 'letsencrypt',
)

const renewCertLabel = computed(() => {
  if (isRenewingCert.value || isCertIssuing(loadedSite.value?.certificateStatus)) {
    return 'Renewing...'
  }
  return 'Renew Cert'
})

const renewCertHint = computed(() => {
  const sslType = String(loadedSite.value?.sslType || '').toLowerCase()
  if (sslType === 'letsencrypt') {
    return 'Issue a new Let\'s Encrypt certificate using the current DNS-01 settings.'
  }
  if (sslType === 'custom') {
    return 'Manual certificates cannot be renewed automatically. Upload a new certificate in Origin.'
  }
  if (sslType === 'zerossl' || sslType === 'googletrust') {
    return 'Automatic renewal is only available for Let\'s Encrypt.'
  }
  return 'Select Let\'s Encrypt in Origin settings to renew automatically.'
})

const syncDraftServersFromSite = (site, { force = false } = {}) => {
  const sameSite =
    site &&
    loadedSite.value &&
    String(site.id) === String(loadedSite.value.id)
  // Keep in-progress edge edits across live refreshes.
  if (!force && sameSite && edgesDirty.value) return
  draftServerIds.value = Array.isArray(site?.serverIds) ? [...site.serverIds] : []
  serverSearch.value = ''
  isServerDropdownOpen.value = false
}

const applyLoadedSite = (site, { forceEdges = true } = {}) => {
  syncDraftServersFromSite(site, { force: forceEdges })
  loadedSite.value = site
}

const onOriginUpdated = (site) => {
  if (!site) return
  applyLoadedSite(site, { forceEdges: true })
  const index = siteOptions.value.findIndex((item) => String(item.id) === String(site.id))
  if (index !== -1) {
    siteOptions.value[index] = { ...siteOptions.value[index], ...site }
  }
  window.dispatchEvent(new CustomEvent('cdnproxy-sites-changed'))
  void loadOverviewExtras(site?.id)
}

const openServerDropdown = () => {
  isServerDropdownOpen.value = true
}

const toggleServerDropdown = () => {
  isServerDropdownOpen.value = !isServerDropdownOpen.value
}

const addDraftServer = (server) => {
  if (!server) return
  const id = Number(server.id)
  if (!Number.isFinite(id) || draftServerIds.value.some((item) => Number(item) === id)) return
  draftServerIds.value = [...draftServerIds.value, id]
  serverSearch.value = ''
  isServerDropdownOpen.value = false
}

const removeDraftServer = (serverId) => {
  const id = Number(serverId)
  draftServerIds.value = draftServerIds.value.filter((item) => Number(item) !== id)
}

const buildSiteUpdatePayload = (serverIds) => {
  const site = loadedSite.value
  const sslType = String(site?.sslType || 'none').toLowerCase()
  const isNone = sslType === 'none'
  return {
    domain: site.domain,
    status: site.status,
    wafId: site.wafId ?? null,
    certificateStatus: isNone ? 'none' : site.certificateStatus,
    certificateExpiry: isNone
      ? null
      : (site.certificateExpiry ? new Date(site.certificateExpiry).toISOString() : null),
    cacheRatio: Number(site.cacheRatio) || 0,
    bandwidth: Number(site.bandwidth) || 0,
    sslType,
    sslCert: sslType === 'custom' ? String(site.sslCert || '') : '',
    sslCertKey: '',
    serverIds: [...serverIds],
  }
}

const saveAssignedEdges = async () => {
  if (!loadedSite.value?.id || !edgesDirty.value || isSavingEdges.value) return
  isSavingEdges.value = true
  try {
    const updated = await updateSite(loadedSite.value.id, buildSiteUpdatePayload(draftServerIds.value))
    onOriginUpdated(updated || loadedSite.value)
    notifySiteEdgeSync(EDGES_TITLE, updated?.edgeSync, {
      fallbackSuccess: 'Assigned edges updated.',
    })
  } catch (error) {
    notifyError(EDGES_TITLE, error?.message || 'Could not update assigned edges.')
  } finally {
    isSavingEdges.value = false
  }
}

const resetOverviewExtras = () => {
  overviewExtras.value = {
    cacheRules: [],
    compress: null,
    ports: null,
    shieldSettings: null,
    shieldOverview: null,
    shieldDecisions: null,
    upstreams: [],
    originRoutes: null,
  }
}

const loadOverviewExtras = async (siteId) => {
  if (!siteId) {
    resetOverviewExtras()
    overviewExtrasLoading.value = false
    return
  }
  overviewExtrasLoading.value = true
  try {
    const [cacheRules, compress, ports, shieldSettings, shieldOverview, shieldDecisions, upstreams, originRoutes] =
      await Promise.all([
        fetchCacheRules(siteId).catch(() => []),
        fetchCompressSettings(siteId).catch(() => null),
        fetchSitePorts(siteId).catch(() => null),
        fetchShieldSettings(siteId).catch(() => null),
        fetchShieldOverview(siteId).catch(() => null),
        fetchShieldDecisionSummary(siteId).catch(() => null),
        fetchUpstreamServers(siteId).catch(() => []),
        fetchOriginRoutes(siteId).catch(() => null),
      ])
    if (String(selectedSiteId.value) !== String(siteId)) return
    overviewExtras.value = {
      cacheRules: Array.isArray(cacheRules) ? cacheRules : [],
      compress,
      ports,
      shieldSettings,
      shieldOverview,
      shieldDecisions,
      upstreams: Array.isArray(upstreams) ? upstreams : [],
      originRoutes,
    }
  } finally {
    if (String(selectedSiteId.value) === String(siteId)) {
      overviewExtrasLoading.value = false
    }
  }
}

const loadServers = async () => {
  try {
    const data = await fetchServers()
    serverOptions.value = Array.isArray(data) ? data : []
  } catch {
    serverOptions.value = []
  }
}

const onEdgePickerDocumentClick = (event) => {
  if (!isServerDropdownOpen.value) return
  const root = edgePickerRef.value
  if (root && !root.contains(event.target)) {
    isServerDropdownOpen.value = false
  }
}

const renewCert = async () => {
  if (!loadedSite.value?.id || !canRenewCert.value || isRenewingCert.value) return
  isRenewingCert.value = true
  try {
    const updated = await renewSiteCertificate(loadedSite.value.id)
    onOriginUpdated(updated || loadedSite.value)
    notifySuccess(SETTINGS_TITLE, "Let's Encrypt renewal started.")
  } catch (error) {
    notifyError(SETTINGS_TITLE, error?.message || 'Certificate could not be renewed.')
  } finally {
    isRenewingCert.value = false
  }
}

const syncRouteTab = async (tabId) => {
  const query = { ...route.query }
  if (tabId === 'general') {
    delete query.tab
  } else {
    query.tab = tabId
  }
  await router.replace({ query })
}

const onTabClick = async (tabId) => {
  if (tabId === 'waf' && !loadedSite.value) {
    notifyError(SETTINGS_TITLE, 'Site details are still loading. Please try again.')
    return
  }
  focusShield.value = false
  activeTab.value = tabId
  await syncRouteTab(tabId)
}

const openShield = async () => {
  await onTabClick('waf')
  if (activeTab.value === 'waf') focusShield.value = true
}

const loadSites = async () => {
  try {
    const data = await fetchSites()
    siteOptions.value = Array.isArray(data) ? data : []
  } catch (error) {
    siteOptions.value = []
    notifyError(SETTINGS_TITLE, error?.message || 'Sites could not be loaded.')
  }
}

let siteLoadPendingId = null

const loadSelectedSite = async () => {
  if (!selectedSiteId.value) {
    loadedSite.value = null
    draftServerIds.value = []
    resetOverviewExtras()
    return
  }

  const requestedId = String(selectedSiteId.value)
  if (siteLoadPendingId === requestedId) return
  siteLoadPendingId = requestedId
  try {
    const site = await fetchSite(requestedId)
    if (String(selectedSiteId.value) !== requestedId) return
    applyLoadedSite(site, { forceEdges: true })
    void loadOverviewExtras(site?.id)
  } catch (error) {
    notifyError(SETTINGS_TITLE, error?.message || 'Site could not be loaded.')
  } finally {
    if (siteLoadPendingId === requestedId) siteLoadPendingId = null
  }
}

const onSiteSelected = async () => {
  const keepProtectTab = String(route.query.tab || '').toLowerCase() === 'waf'
  if (activeTab.value === 'waf' && !keepProtectTab) {
    activeTab.value = 'general'
  }
  const query = { ...route.query }
  if (selectedSiteId.value) {
    query.siteId = selectedSiteId.value
  } else {
    delete query.siteId
  }
  await router.replace({ query })
  await loadSelectedSite()
}

const applyRouteQuery = () => {
  const tab = String(route.query.tab || '').toLowerCase()
  if (tab === 'shield') {
    activeTab.value = 'waf'
    focusShield.value = true
    void router.replace({ query: { ...route.query, tab: 'waf' } })
  } else if (tab === 'waf' || tab === 'traffic' || tab === 'origin' || tab === 'certificate') {
    activeTab.value = tab
  } else if (tab) {
    activeTab.value = 'general'
  }

  const siteId = route.query.siteId
  if (siteId != null && String(siteId).trim() !== '') {
    selectedSiteId.value = String(siteId)
  }
}

watch(
  () => route.fullPath,
  () => {
    applyRouteQuery()
    if (selectedSiteId.value && String(loadedSite.value?.id ?? '') !== String(selectedSiteId.value)) {
      void loadSelectedSite()
    }
  },
)

let certPollTimer = null
let siteLiveTimer = null
let siteLiveInFlight = false
const SITE_LIVE_REFRESH_MS = 15_000

const stopCertPoll = () => {
  if (certPollTimer) {
    clearInterval(certPollTimer)
    certPollTimer = null
  }
}

const stopSiteLivePoll = () => {
  if (siteLiveTimer) {
    clearInterval(siteLiveTimer)
    siteLiveTimer = null
  }
}

const refreshSiteLive = async () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return
  if (siteLiveInFlight) return
  siteLiveInFlight = true
  try {
    const data = await fetchSites()
    siteOptions.value = Array.isArray(data) ? data : []
    if (!selectedSiteId.value) return
    const site = await fetchSite(selectedSiteId.value)
    // Refresh overview metrics without broadcasting a global sites-changed event.
    if (loadedSite.value && String(loadedSite.value.id) === String(site.id)) {
      applyLoadedSite(site, { forceEdges: false })
      const index = siteOptions.value.findIndex((item) => String(item.id) === String(site.id))
      if (index !== -1) {
        siteOptions.value[index] = { ...siteOptions.value[index], ...site }
      }
    } else {
      applyLoadedSite(site, { forceEdges: true })
      void loadOverviewExtras(site?.id)
    }
  } catch {
    // Silent refresh — keep current view on transient errors.
  } finally {
    siteLiveInFlight = false
  }
}

const startSiteLivePoll = () => {
  stopSiteLivePoll()
  siteLiveTimer = window.setInterval(() => {
    void refreshSiteLive()
  }, SITE_LIVE_REFRESH_MS)
}

const onVisibilityChange = () => {
  if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
    void refreshSiteLive()
  }
}

watch(
  () => loadedSite.value?.certificateStatus,
  (status) => {
    if (!isCertIssuing(status) || !selectedSiteId.value) {
      stopCertPoll()
      return
    }
    if (certPollTimer) return
    certPollTimer = setInterval(async () => {
      try {
        const site = await fetchSite(selectedSiteId.value)
        if (String(site?.id) !== String(selectedSiteId.value)) return
        if (isCertIssuing(site?.certificateStatus)) {
          applyLoadedSite(site, { forceEdges: false })
        } else {
          onOriginUpdated(site)
        }
      } catch {
        // Keep polling while renewal is in progress.
      }
    }, 3000)
  },
  { immediate: true },
)

onMounted(async () => {
  document.addEventListener('visibilitychange', onVisibilityChange)
  document.addEventListener('click', onEdgePickerDocumentClick)
  await Promise.all([loadSites(), loadServers()])
  applyRouteQuery()
  if (!selectedSiteId.value && siteOptions.value.length) {
    selectedSiteId.value = String(siteOptions.value[0].id)
    await onSiteSelected()
  } else if (selectedSiteId.value) {
    await loadSelectedSite()
  }
  startSiteLivePoll()
})

onBeforeUnmount(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
  document.removeEventListener('click', onEdgePickerDocumentClick)
  stopCertPoll()
  stopSiteLivePoll()
})
</script>

<style scoped>
.cfg-section__warn {
  color: var(--dorian-warn, #e0a83f) !important;
}

.cfg-detail__link {
  color: var(--dorian-viper-400, var(--app-accent));
  font-weight: 600;
  text-decoration: none;
}

.cfg-detail__link:hover {
  text-decoration: underline;
}

.cfg-view {
  --cfg-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 1680px;
  margin: 0 auto;
  min-height: 100%;
  font-family: var(--font-sans, 'Inter', system-ui, sans-serif);
}

.num {
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-variant-numeric: tabular-nums;
}

.cfg-topbar {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

.cfg-kicker {
  margin: 0 0 3px;
  font-family: var(--font-label);
  font-size: var(--type-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--dorian-viper-400, var(--app-accent));
}

.cfg-topbar__left h2 {
  margin: 0 0 3px;
  font-size: 1.4rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--app-heading);
  line-height: 1.2;
}

.cfg-topbar__left p:last-child {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 13px;
}

.cfg-site-picker {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 240px;
}

.cfg-site-picker label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.cfg-site-picker select {
  border: 1px solid var(--app-input-border);
  border-radius: var(--radius-sm);
  padding: 9px 12px;
  font-size: 13.5px;
  background: var(--app-input-bg);
  color: var(--app-text);
  outline: none;
  min-width: 260px;
}

.cfg-site-picker select:focus {
  border-color: var(--app-accent);
  box-shadow: 0 0 0 2px var(--app-accent-soft);
}

.cfg-empty,
.cfg-panel-empty {
  padding: 36px 20px;
  border: 1px solid var(--app-border);
  border-radius: var(--cfg-radius);
  background: var(--app-surface);
  text-align: center;
  color: var(--app-text-muted);
}

.cfg-empty h3 {
  margin: 0 0 6px;
  color: var(--app-heading);
  font-size: 1.05rem;
}

.cfg-empty p {
  margin: 0;
  font-size: 13.5px;
}

.cfg-statusbar {
  --status-tone: var(--app-text-muted);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 14px;
  padding: 12px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background:
    radial-gradient(90% 140% at 0% 0%, color-mix(in srgb, var(--status-tone) 9%, transparent) 0%, transparent 60%),
    var(--app-surface);
}

.cfg-statusbar--active { --status-tone: var(--dorian-viper-400, #3fbd85); }
.cfg-statusbar--idle { --status-tone: var(--dorian-warn, #e0a83f); }

.cfg-avatar {
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: var(--radius-lg);
  color: var(--status-tone);
  background: color-mix(in srgb, var(--status-tone) 13%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--status-tone) 30%, transparent);
}

.cfg-avatar svg { width: 19px; height: 19px; }

.cfg-status-domain {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.cfg-status-domain strong {
  font-size: 15px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--app-heading);
}

.cfg-status-domain span {
  font-size: 12px;
  color: var(--app-text-muted);
}

.cfg-status-pills {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.cfg-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 650;
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  border: 0.5px solid transparent;
}

.cfg-pill--muted,
.cfg-pill.is-none {
  color: var(--app-text-muted);
  background: rgba(139, 151, 143, 0.1);
  border-color: rgba(139, 151, 143, 0.2);
}

.cfg-pill.on,
.cfg-pill.is-valid {
  color: var(--dorian-viper-400, #3fbd85);
  background: rgba(46, 158, 108, 0.12);
  border-color: rgba(46, 158, 108, 0.26);
}

.cfg-pill.off,
.cfg-pill.is-failed,
.cfg-pill.is-expired {
  color: #e15241;
  background: rgba(225, 82, 65, 0.12);
  border-color: rgba(225, 82, 65, 0.26);
}

.cfg-pill.is-expiring,
.cfg-pill.is-issuing,
.cfg-pill.is-pending {
  color: #e0a83f;
  background: rgba(224, 168, 63, 0.12);
  border-color: rgba(224, 168, 63, 0.26);
}

.cfg-activity {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 650;
  background: color-mix(in srgb, currentColor 13%, transparent);
  border: 0.5px solid color-mix(in srgb, currentColor 30%, transparent);
}

.cfg-activity__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.cfg-activity--active {
  color: var(--dorian-viper-400, #3fbd85);
}

.cfg-activity--active .cfg-activity__dot {
  box-shadow: 0 0 0 3px rgba(63, 189, 133, 0.2);
  animation: cfg-pulse 1.8s ease-in-out infinite;
}

.cfg-activity--idle { color: #e0a83f; }
.cfg-activity--offline { color: var(--app-text-muted); }

@keyframes cfg-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.45; }
}

.cfg-tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
  overflow-x: auto;
  scrollbar-width: none;
}

.cfg-tabs::-webkit-scrollbar { display: none; }

.cfg-tab {
  flex: 1 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 14px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--app-text-muted);
  font: inherit;
  white-space: nowrap;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
}

.cfg-tab:hover:not(.active):not(:disabled) {
  color: var(--app-heading);
  background: var(--app-surface-muted);
}

.cfg-tab:focus-visible {
  outline: 2px solid var(--app-accent);
  outline-offset: -2px;
}

.cfg-tab.active {
  color: var(--dorian-viper-400, var(--app-accent));
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 12%, var(--app-surface-muted));
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 40%, transparent);
}

.cfg-tab:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cfg-tab__icon { width: 16px; height: 16px; flex-shrink: 0; }

.cfg-tab__label {
  font-size: 13px;
  font-weight: 600;
}

.cfg-panel {
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface);
  padding: 18px;
  min-height: 320px;
}

.cfg-overview {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.cfg-section-kicker {
  margin: 0;
  font-family: var(--font-label);
  font-size: var(--type-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--dorian-viper-400, var(--app-accent));
}

.cfg-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.cfg-metric {
  position: relative;
  padding: 13px 14px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background:
    radial-gradient(120% 120% at 100% 0%, color-mix(in srgb, var(--metric-accent) 8%, transparent) 0%, transparent 55%),
    var(--app-surface-muted);
  overflow: hidden;
}

.cfg-metric--viper { --metric-accent: var(--dorian-viper-400, #3fbd85); }
.cfg-metric--ok { --metric-accent: var(--dorian-viper-400, #3fbd85); }
.cfg-metric--l4 { --metric-accent: var(--dorian-l4, #6b9fd4); }
.cfg-metric--signal { --metric-accent: var(--dorian-viper-400, #3fbd85); }

.cfg-metric__label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--app-text-muted);
  font-weight: 650;
}

.cfg-metric__label::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 2px;
  background: var(--metric-accent);
}

.cfg-metric__value {
  display: block;
  margin-top: 8px;
  font-size: 1.35rem;
  font-weight: 650;
  color: var(--app-heading);
  letter-spacing: -0.02em;
}

.cfg-metric__value--sm {
  font-size: 1rem;
}

.cfg-metric__hint {
  display: block;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--app-text-muted);
}

.cfg-sections {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.cfg-section {
  padding: 14px 16px 16px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
}

.cfg-section--wide {
  grid-column: 1 / -1;
}

.cfg-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 0.5px solid var(--app-border);
}

.cfg-section__head > div:first-child {
  flex: 1 1 200px;
  min-width: 0;
}

.cfg-section__head h3 {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 650;
  color: var(--app-heading);
}

.cfg-section__head p {
  margin: 0;
  font-size: 12.5px;
  color: var(--app-text-muted);
  line-height: 1.4;
}

.cfg-section__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex: none;
}

.cfg-btn {
  display: inline-flex;
  align-items: center;
  height: var(--btn-height-md, 36px);
  border: 0.5px solid var(--app-border-strong);
  background: transparent;
  color: var(--app-text);
  border-radius: var(--btn-radius, 8px);
  padding: 0 var(--btn-padding-x-md, 16px);
  font-size: var(--btn-font-size-md, 13px);
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
}

.cfg-btn:hover:not(:disabled) {
  color: var(--app-heading);
  background: var(--app-surface);
  border-color: var(--app-border-strong);
}

.cfg-btn--primary {
  border: none;
  background: var(--dorian-viper-500, var(--app-accent));
  color: #08120e;
}

.cfg-btn--primary:hover:not(:disabled) {
  filter: brightness(1.06);
  color: #08120e;
  background: var(--dorian-viper-500, var(--app-accent));
}

.cfg-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.cfg-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.cfg-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.cfg-detail--wide {
  grid-column: 1 / -1;
}

.cfg-detail__label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.cfg-detail__value {
  font-size: 13px;
  color: var(--app-heading);
  word-break: break-word;
}

.cfg-detail__value--error {
  color: #e15241;
}

.cfg-muted {
  color: var(--app-text-muted);
}

.cfg-edges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.cfg-edge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px 6px 10px;
  border-radius: 999px;
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
  color: var(--app-heading);
  font-size: 12.5px;
  font-weight: 600;
}

.cfg-edge--chip {
  cursor: pointer;
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
}

.cfg-edge--chip:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 45%, var(--app-border));
}

.cfg-edge--chip:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.cfg-edge .cfg-edge__dot {
  color: var(--dorian-viper-400, #3fbd85);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 18%, transparent);
}

.cfg-edge__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
}

.cfg-edge__remove {
  margin-left: 2px;
  font-size: 14px;
  line-height: 1;
  color: var(--app-text-muted);
}

.cfg-edge-picker {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-width: 420px;
}

.cfg-edge-picker__label {
  font-size: 12px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.cfg-combobox {
  position: relative;
  display: flex;
  align-items: center;
}

.cfg-combobox input {
  width: 100%;
  padding: 8px 36px 8px 12px;
  border-radius: var(--radius-md);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
  color: var(--app-heading);
  font-size: 13px;
}

.cfg-combobox input:focus {
  outline: none;
  border-color: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 55%, var(--app-border));
}

.cfg-combobox__arrow {
  position: absolute;
  right: 10px;
  width: 14px;
  height: 14px;
  color: var(--app-text-muted);
  pointer-events: none;
}

.cfg-combobox__arrow svg {
  width: 14px;
  height: 14px;
}

.cfg-combobox__menu {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  right: 0;
  z-index: 20;
  max-height: 220px;
  overflow: auto;
  padding: 4px;
  border-radius: var(--radius-md);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
  box-shadow: 0 8px 24px color-mix(in srgb, #000 18%, transparent);
}

.cfg-combobox__option {
  display: block;
  width: 100%;
  text-align: left;
  padding: 8px 10px;
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--app-heading);
  font-size: 12.5px;
  cursor: pointer;
}

.cfg-combobox__option:hover {
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 12%, transparent);
}

.cfg-combobox__empty {
  padding: 10px;
  font-size: 12.5px;
  color: var(--app-text-muted);
}

.cfg-info-empty {
  margin: 0 0 12px;
  font-size: 13px;
  color: var(--app-text-muted);
}

.cfg-waf-prompt {
  max-width: 560px;
  margin: 24px auto;
  padding: 24px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.cfg-waf-prompt .cfg-head__kicker { margin-top: 6px; }

.cfg-waf-prompt h3 {
  margin: 0;
  font-size: 1.1rem;
  color: var(--app-heading);
}

.cfg-waf-prompt p {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 13.5px;
  line-height: 1.5;
}

.cfg-waf-prompt .cfg-btn {
  align-self: flex-start;
  margin-top: 4px;
}

.role-pill {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  border-radius: var(--radius-sm);
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 650;
  line-height: 1.2;
}

.role-pill--predefined {
  color: #5b9df0;
  background: rgba(91, 157, 240, 0.14);
  border: 1px solid rgba(91, 157, 240, 0.3);
}

.role-pill--custom {
  color: var(--dorian-viper-400, #3fbd85);
  background: rgba(46, 158, 108, 0.14);
  border: 1px solid rgba(46, 158, 108, 0.28);
}

@media (max-width: 1100px) {
  .cfg-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 760px) {
  .cfg-metrics,
  .cfg-sections,
  .cfg-detail-grid {
    grid-template-columns: 1fr;
  }

  .cfg-tab {
    flex: 0 0 auto;
  }

  .cfg-section--wide {
    grid-column: auto;
  }

  .cfg-section__head {
    flex-direction: column;
  }
}
</style>
