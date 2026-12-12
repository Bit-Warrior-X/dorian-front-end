<template>
  <div class="dashboard-view shield-analytics" :aria-busy="loading">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h1>Proxy Shield</h1>
        <p>What Shield refused on the edge before it reached your origin, why, and which accounts or devices were closed.</p>
      </div>
      <div class="dash-topbar__right dash-topbar__links">
        <RouterLink class="dash-panel-link" :to="configureLink">Configure Shield</RouterLink>
        <RouterLink class="dash-panel-link" :to="{ name: 'firewall-analytics' }">Firewall (L7)</RouterLink>
        <AppTopbarActions />
      </div>
    </header>

    <AnalyticsGroupNav />

    <div class="dash-filterbar" aria-label="Shield filters">
      <div class="dash-filter-field">
        <label for="shield-site">Site</label>
        <select id="shield-site" v-model="siteId" class="dash-select" :disabled="loadingSites || loading">
          <option v-if="!sites.length" disabled value="">{{ loadingSites ? 'Loading…' : 'No sites' }}</option>
          <option v-for="site in sites" :key="site.id" :value="String(site.id)">
            {{ site.domain || site.name || `Site ${site.id}` }}
          </option>
        </select>
      </div>
      <div class="dash-filter-field">
        <label>Time range</label>
        <div class="dash-range-pills">
          <button
            v-for="range in RANGES"
            :key="range.hours"
            type="button"
            class="dash-range-pill"
            :class="{ active: hours === range.hours }"
            :disabled="loading"
            @click="hours = range.hours"
          >
            {{ range.label }}
          </button>
        </div>
      </div>
      <div class="dash-filter-summary">
        <span class="dash-live-dot" aria-hidden="true"></span>
        Last {{ rangeLabel }}
      </div>
      <button type="button" class="dash-filter-apply" :disabled="!siteId || loading" @click="refresh">
        <span v-if="loading" class="dash-spinner dash-spinner--btn" aria-hidden="true"></span>
        {{ loading ? 'Loading…' : 'Refresh' }}
      </button>
    </div>

    <div v-if="!siteId && !loadingSites" class="dash-panel shield-an__state">
      <p>Add a site first — Shield activity is reported per site.</p>
    </div>
    <div v-else-if="loadError" class="dash-panel shield-an__state shield-an__state--error">
      <p>{{ loadError }}</p>
      <button type="button" class="cfg-btn cfg-btn--sm" @click="refresh">Try again</button>
    </div>

    <template v-else-if="siteId">
      <nav class="dash-tabbar" aria-label="Shield sections" role="tablist">
        <button
          v-for="tab in TABS"
          :key="tab.id"
          type="button"
          role="tab"
          class="dash-tab"
          :class="{ active: activeTab === tab.id }"
          :aria-selected="activeTab === tab.id"
          @click="activeTab = tab.id"
        >
          <svg class="dash-tab__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <template v-if="tab.id === 'overview'"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /></template>
            <template v-else-if="tab.id === 'log'"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></template>
            <template v-else><circle cx="9" cy="8" r="3.2" /><path d="M3.5 19c.8-3 3-4.6 5.5-4.6s4.7 1.6 5.5 4.6" /><path d="M16 11l2 2 3.5-3.5" /></template>
          </svg>
          <span class="dash-tab__label">{{ tab.label }}</span>
          <span v-if="tab.id === 'accounts' && closedNow" class="shield-an__tab-count num">{{ closedNow }}</span>
        </button>
      </nav>

      <!-- Overview -->
      <div v-show="activeTab === 'overview'" class="analytics-tab-panel">
        <section class="dash-kpi-strip" aria-label="Shield summary">
          <article class="dash-kpi dash-kpi--danger">
            <span class="dash-kpi__label">Refused</span>
            <span class="dash-kpi__value num">{{ formatNumber(refusedTotal) }}</span>
            <span class="dash-kpi__hint">enforced at the edge · last {{ rangeLabel }}</span>
          </article>
          <article class="dash-kpi dash-kpi--info">
            <span class="dash-kpi__label">Top reason</span>
            <span class="dash-kpi__value shield-an__kpi-text">{{ refusals[0] ? shieldDecisionLabel(refusals[0][0]) : 'None' }}</span>
            <span class="dash-kpi__hint">{{ refusals[0] ? `${refusalShare(refusals[0][1])} of refusals` : 'nothing refused in this window' }}</span>
          </article>
          <article class="dash-kpi dash-kpi--warn">
            <span class="dash-kpi__label">Closed accounts</span>
            <span class="dash-kpi__value num">{{ formatNumber(closedNow) }}</span>
            <span class="dash-kpi__hint">{{ permanentCount ? `${permanentCount} permanent` : 'closed for sharing right now' }}</span>
          </article>
          <article class="dash-kpi">
            <span class="dash-kpi__label">Dry-run matches</span>
            <span class="dash-kpi__value num">{{ formatNumber(dryRunTotal) }}</span>
            <span class="dash-kpi__hint">would be refused · not enforced</span>
          </article>
        </section>

        <section class="dash-grid12">
          <div class="dash-panel c-6">
            <div class="dash-panel-head">
              <div>
                <h3 class="info-hint-heading">
                  <span>Refusals by reason</span>
                  <InfoHint
                    text="Enforced Shield refusals grouped by the edge decision (maintenance, scanner trap, VPN/Tor, sharing…). Dry-run matches are counted separately. Click a reason to open those rows in the decision log."
                    aria-label="Refusals by reason help"
                  />
                </h3>
                <p class="dash-panel-desc">Which Shield layer refused the request</p>
              </div>
            </div>
            <div v-if="refusals.length" class="url-bars">
              <button
                v-for="[decision, count] in refusals"
                :key="decision"
                type="button"
                class="url-bar-row url-bar-row--btn"
                :title="`Show ${shieldDecisionLabel(decision)} in the decision log`"
                @click="openLog({ decision })"
              >
                <span class="url-bar-label">{{ shieldDecisionLabel(decision) }}</span>
                <span class="url-bar-line">
                  <span class="url-bar-track">
                    <span class="url-bar-fill url-bar-fill--danger" :style="{ width: `${barWidth(count)}%` }"></span>
                  </span>
                  <span class="url-bar-value num">{{ formatNumber(count) }}</span>
                  <span class="url-bar-share num">{{ refusalShare(count) }}</span>
                </span>
              </button>
            </div>
            <p v-else class="empty-row">No refusals in the last {{ rangeLabel }}.</p>
          </div>

          <div class="dash-panel c-6">
            <div class="dash-panel-head">
              <div>
                <h3>Top refused IPs</h3>
                <p class="dash-panel-desc">Clients Shield refused most often · click to see their requests</p>
              </div>
            </div>
            <div class="table-wrap">
              <table v-table-labels class="ip-table table-stack table-stack--plain">
                <thead>
                  <tr>
                    <th>IP</th>
                    <th>Last reason</th>
                    <th class="t-right">Refused</th>
                    <th class="t-right">Last seen</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in topIps" :key="row.ip" class="is-clickable" @click="openLog({ ip: row.ip })">
                    <td class="num">{{ row.ip }}</td>
                    <td><span class="shield-an__reason">{{ shieldDecisionLabel(row.decision) }}</span></td>
                    <td class="num t-right">{{ formatNumber(row.count) }}</td>
                    <td class="t-right shield-an__muted">{{ formatRelativeTime(row.lastSeen) }}</td>
                  </tr>
                  <tr v-if="!topIps.length">
                    <td colspan="4" class="empty-row">No refused clients in this window</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="dryRuns.length" class="dash-panel c-12">
            <div class="dash-panel-head">
              <div>
                <h3 class="info-hint-heading">
                  <span>Dry-run matches</span>
                  <InfoHint
                    text="Requests that matched a rule in dry-run mode. They were allowed through. When the matches look right, switch the rule to enforce in Shield settings."
                    aria-label="Dry-run help"
                  />
                </h3>
                <p class="dash-panel-desc">Would have been refused — check before enforcing</p>
              </div>
              <button type="button" class="dash-panel-link shield-an__link-btn" @click="openLog({ mode: 'dry' })">View rows →</button>
            </div>
            <div class="url-bars">
              <div v-for="[decision, count] in dryRuns" :key="`dry-${decision}`" class="url-bar-row">
                <span class="url-bar-label">{{ shieldDecisionLabel(decision) }}</span>
                <span class="url-bar-line">
                  <span class="url-bar-track">
                    <span class="url-bar-fill url-bar-fill--l7" :style="{ width: `${dryBarWidth(count)}%` }"></span>
                  </span>
                  <span class="url-bar-value num">{{ formatNumber(count) }}</span>
                </span>
              </div>
            </div>
          </div>
        </section>
      </div>

      <!-- Decision log -->
      <div v-show="activeTab === 'log'" class="analytics-tab-panel">
        <div class="dash-panel">
          <div class="shield-an__log-tools">
            <label class="shield-an__search">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
              <input
                v-model.trim="logIp"
                type="search"
                placeholder="Filter by IP"
                aria-label="Filter by IP"
                @keydown.enter.prevent="loadLog"
                @search="loadLog"
              />
            </label>
            <select v-model="logDecision" class="dash-select" aria-label="Reason" @change="loadLog">
              <option value="">All reasons</option>
              <option v-for="option in decisionOptions" :key="option" :value="option">
                {{ shieldDecisionLabel(option) }}
              </option>
            </select>
            <div class="shield-an__seg" role="radiogroup" aria-label="Rows">
              <button
                v-for="mode in LOG_MODES"
                :key="mode.id"
                type="button"
                role="radio"
                :aria-checked="logMode === mode.id"
                :class="{ active: logMode === mode.id }"
                @click="logMode = mode.id; loadLog()"
              >
                {{ mode.label }}
              </button>
            </div>
            <button v-if="logFiltered" type="button" class="shield-an__clear" @click="clearLogFilters">Clear filters</button>
            <span class="dash-count-tag shield-an__count">{{ logLoading ? 'Loading…' : `${formatNumber(decisions.length)} shown` }}</span>
          </div>

          <div class="table-wrap table-wrap--tall">
            <table v-table-labels class="ip-table table-stack table-stack--plain">
              <thead>
                <tr>
                  <th>When</th>
                  <th>IP</th>
                  <th>Reason</th>
                  <th>Path / detail</th>
                  <th>User</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="row in decisions" :key="row.id">
                  <td class="shield-an__when">
                    <span class="num">{{ formatClock(row.createdAt) }}</span>
                    <small>{{ formatRelativeTime(row.createdAt) }}</small>
                  </td>
                  <td>
                    <button type="button" class="shield-an__ip num" :title="`Only ${row.ip}`" @click="openLog({ ip: row.ip })">
                      {{ row.ip }}
                    </button>
                  </td>
                  <td>
                    <span class="shield-an__reason" :class="{ 'is-dry': row.dryRun, 'is-allow': row.decision === 'allow' }">
                      {{ shieldDecisionLabel(row.decision) }}
                    </span>
                    <span v-if="row.dryRun" class="shield-an__dry">dry-run</span>
                  </td>
                  <td class="shield-an__path" :title="row.path || row.detail || ''">{{ row.path || row.detail || '—' }}</td>
                  <td>{{ row.username || '—' }}</td>
                </tr>
                <tr v-if="!decisions.length && !logLoading">
                  <td colspan="5" class="empty-row">
                    {{ logFiltered ? 'No rows match these filters.' : `Nothing logged in the last ${rangeLabel}.` }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-if="decisions.length >= LOG_LIMIT" class="shield-an__foot">
            Showing the latest {{ LOG_LIMIT }} rows. Narrow by IP or reason to see older entries.
          </p>
        </div>
      </div>

      <!-- Accounts & devices -->
      <div v-show="activeTab === 'accounts'" class="analytics-tab-panel">
        <section class="dash-grid12">
          <div class="dash-panel c-6">
            <div class="dash-panel-head">
              <div>
                <h3 class="info-hint-heading">
                  <span>Closed accounts</span>
                  <InfoHint
                    text="Accounts Shield closed for sharing. Reopen clears the edge gate immediately — have the owner change the password first or it will be closed again. Accounts that hit the reopen limit become permanent."
                    aria-label="Closed accounts help"
                  />
                </h3>
                <p class="dash-panel-desc">Change the account password before reopening</p>
              </div>
            </div>
            <ul v-if="closedUsers.length" class="shield-an__list">
              <li v-for="row in closedUsers" :key="row.id">
                <div class="shield-an__list-main">
                  <strong>{{ row.username }}</strong>
                  <span>
                    <span class="shield-an__status" :class="`is-${row.status}`">{{ closedStatusLabel(row.status) }}</span>
                    <template v-if="row.status === 'closed' && row.opensAt"> · opens {{ formatRelativeTime(row.opensAt) }}</template>
                    <template v-else-if="row.closedAt"> · closed {{ formatRelativeTime(row.closedAt) }}</template>
                    · {{ row.closeCount }} close{{ row.closeCount === 1 ? '' : 's' }}, {{ row.reopenCount }} reopen{{ row.reopenCount === 1 ? '' : 's' }}
                  </span>
                </div>
                <button
                  v-if="row.status === 'closed'"
                  type="button"
                  class="cfg-btn cfg-btn--sm"
                  :disabled="reopeningId === row.id"
                  @click="reopen(row)"
                >
                  {{ reopeningId === row.id ? 'Reopening…' : 'Reopen' }}
                </button>
              </li>
            </ul>
            <p v-else class="empty-row">No accounts closed for sharing.</p>
          </div>

          <div class="dash-panel c-6">
            <div class="dash-panel-head">
              <div>
                <h3>Sharing activity</h3>
                <p class="dash-panel-desc">Alerts, closes and reopens · last {{ rangeLabel }}</p>
              </div>
            </div>
            <ul v-if="sharingEvents.length" class="shield-an__list">
              <li v-for="ev in sharingEvents" :key="ev.id">
                <div class="shield-an__list-main">
                  <strong>{{ ev.username }}</strong>
                  <span>
                    <span class="shield-an__status" :class="`is-${ev.kind}`">{{ sharingKindLabel(ev.kind) }}</span>
                    <template v-if="ev.ipCount"> · {{ ev.ipCount }} IPs</template>
                    <template v-if="ev.providerCount"> · {{ ev.providerCount }} providers</template>
                  </span>
                </div>
                <span class="shield-an__muted">{{ formatRelativeTime(ev.createdAt) }}</span>
              </li>
            </ul>
            <p v-else class="empty-row">No sharing activity in this window.</p>
          </div>

          <div v-if="showDevicePanel" class="dash-panel c-12">
            <div class="dash-panel-head">
              <div>
                <h3>Device-ID scan bans</h3>
                <p class="dash-panel-desc">IPs banned for cycling device IDs on set-top-box portals · last {{ rangeLabel }}</p>
              </div>
              <span class="dash-count-tag">{{ formatNumber(macScans.length) }}</span>
            </div>
            <div class="table-wrap">
              <table v-table-labels class="ip-table table-stack table-stack--plain">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>IP</th>
                    <th class="t-right">MACs tried</th>
                    <th>Detail</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ev in macScans" :key="ev.id">
                    <td class="shield-an__when">
                      <span class="num">{{ formatClock(ev.createdAt) }}</span>
                      <small>{{ formatRelativeTime(ev.createdAt) }}</small>
                    </td>
                    <td class="num">{{ ev.ip }}</td>
                    <td class="num t-right">{{ formatNumber(ev.macCount) }}</td>
                    <td class="shield-an__path">{{ ev.detail || '—' }}</td>
                  </tr>
                  <tr v-if="!macScans.length">
                    <td colspan="4" class="empty-row">No device-ID scans in this window</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import AnalyticsGroupNav from '@/components/AnalyticsGroupNav.vue'
import InfoHint from '@/components/InfoHint.vue'
import '@/assets/styles/site-config.css'
import { fetchSites } from '@/api/sites'
import {
  fetchShieldClosedUsers,
  fetchShieldDecisionSummary,
  fetchShieldDecisions,
  fetchShieldMacScans,
  fetchShieldSettings,
  fetchShieldSharingEvents,
  fetchShieldTopIps,
  reopenShieldClosedUser,
} from '@/api/shield'
import { formatRelativeTime } from '@/utils/auditFormat'
import { shieldDecisionLabel, shieldRefusalEntries } from '@/utils/shieldDecisions'
import { shieldUsesXtream } from '@/utils/shieldService'
import { notifyError, notifySuccess } from '@/utils/notify'

const TITLE = 'Proxy Shield'
const LOG_LIMIT = 200
const EVENT_LIMIT = 500
const RANGES = [
  { label: '1H', hours: 1 },
  { label: '12H', hours: 12 },
  { label: '1D', hours: 24 },
  { label: '7D', hours: 168 },
  { label: '1M', hours: 720 },
]
const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'log', label: 'Decision log' },
  { id: 'accounts', label: 'Accounts & devices' },
]
const LOG_MODES = [
  { id: 'refused', label: 'Refused' },
  { id: 'dry', label: 'Dry-run' },
  { id: 'all', label: 'All' },
]
const KNOWN_DECISIONS = [
  'maintenance', 'whitelist_only', 'direct_ip', 'trap', 'filter', 'ban', 'smart', 'country',
  'asn', 'nettype', 'stream_limit', 'user_block', 'sharing', 'mac_scan',
]

const route = useRoute()
const router = useRouter()

const sites = ref([])
const loadingSites = ref(false)
const siteId = ref('')
const hours = ref(RANGES.some((r) => r.hours === Number(route.query.hours)) ? Number(route.query.hours) : 24)
const activeTab = ref(TABS.some((t) => t.id === route.query.tab) ? route.query.tab : 'overview')
const loading = ref(false)
const loadError = ref('')

const summary = ref({})
const drySummary = ref({})
const topIps = ref([])
const closedUsers = ref([])
const sharingEvents = ref([])
const macScans = ref([])
const shieldSettingsSnapshot = ref(null)
const showDevicePanel = computed(() => macScans.value.length > 0 || shieldUsesXtream(shieldSettingsSnapshot.value))
const reopeningId = ref(null)

const decisions = ref([])
const logLoading = ref(false)
const logIp = ref('')
const logDecision = ref('')
const logMode = ref('refused')

const rangeLabel = computed(() => {
  const h = hours.value
  if (h < 24) return `${h} hour${h === 1 ? '' : 's'}`
  if (h === 24) return '24 hours'
  if (h === 720) return '30 days'
  return `${Math.round(h / 24)} days`
})

const configureLink = computed(() => ({
  name: 'site-settings',
  query: siteId.value ? { siteId: siteId.value, tab: 'shield' } : { tab: 'shield' },
}))

const refusals = computed(() => shieldRefusalEntries(summary.value))
const refusedTotal = computed(() => refusals.value.reduce((sum, [, c]) => sum + c, 0))
const dryRuns = computed(() => shieldRefusalEntries(drySummary.value))
const dryRunTotal = computed(() => dryRuns.value.reduce((sum, [, c]) => sum + c, 0))
const maxRefusal = computed(() => refusals.value[0]?.[1] || 0)
const maxDry = computed(() => dryRuns.value[0]?.[1] || 0)

const closedNow = computed(
  () => closedUsers.value.filter((r) => r.status === 'closed' || r.status === 'permanent').length,
)
const permanentCount = computed(() => closedUsers.value.filter((r) => r.status === 'permanent').length)


const decisionOptions = computed(() => {
  const seen = new Set([...Object.keys(summary.value || {}), ...Object.keys(drySummary.value || {})])
  KNOWN_DECISIONS.forEach((d) => seen.add(d))
  seen.delete('allow')
  return [...seen].sort((a, b) => shieldDecisionLabel(a).localeCompare(shieldDecisionLabel(b)))
})

const logFiltered = computed(() => Boolean(logIp.value || logDecision.value || logMode.value !== 'refused'))

const formatNumber = (value) => Number(value || 0).toLocaleString()
const barWidth = (count) => (maxRefusal.value ? Math.max(2, (count / maxRefusal.value) * 100) : 0)
const dryBarWidth = (count) => (maxDry.value ? Math.max(2, (count / maxDry.value) * 100) : 0)
const refusalShare = (count) => {
  if (!refusedTotal.value) return '0%'
  const pct = (count / refusedTotal.value) * 100
  if (pct < 1) return '<1%'
  if (pct > 99 && pct < 100) return '>99%'
  return `${Math.round(pct)}%`
}
const formatClock = (value) => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  const sameDay = d.toDateString() === new Date().toDateString()
  return sameDay
    ? d.toLocaleTimeString(undefined, { hour12: false })
    : d.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
}

const CLOSED_STATUS = { closed: 'Closed', permanent: 'Permanent', open: 'Reopened' }
const closedStatusLabel = (status) => CLOSED_STATUS[status] || status
const SHARING_KIND = { alert: 'Alert', close: 'Closed', reopen: 'Reopened', permanent: 'Permanent' }
const sharingKindLabel = (kind) => SHARING_KIND[kind] || kind

const loadSiteList = async () => {
  loadingSites.value = true
  try {
    const data = await fetchSites()
    sites.value = Array.isArray(data) ? data : data?.sites || data?.items || []
    const q = String(route.query.siteId || '')
    if (q && sites.value.some((s) => String(s.id) === q)) siteId.value = q
    else if (sites.value.length) siteId.value = String(sites.value[0].id)
  } catch (error) {
    loadError.value = error?.message || 'Sites could not be loaded.'
  } finally {
    loadingSites.value = false
  }
}

const loadLog = async () => {
  if (!siteId.value) return
  logLoading.value = true
  try {
    const rows = await fetchShieldDecisions(siteId.value, {
      ip: logIp.value,
      decision: logDecision.value,
      blocked: logMode.value !== 'all',
      dryRun: logMode.value === 'refused' ? false : logMode.value === 'dry' ? true : null,
      hours: hours.value,
      limit: LOG_LIMIT,
    })
    decisions.value = Array.isArray(rows) ? rows : []
  } catch (error) {
    decisions.value = []
    notifyError(TITLE, error?.message || 'Decision log could not be loaded.')
  } finally {
    logLoading.value = false
  }
}

const refresh = async () => {
  if (!siteId.value) return
  loading.value = true
  loadError.value = ''
  const id = siteId.value
  const h = hours.value
  try {
    const [sum, dry, top, closed, events, macs, settings] = await Promise.all([
      fetchShieldDecisionSummary(id, { hours: h }),
      fetchShieldDecisionSummary(id, { hours: h, dryRun: true }),
      fetchShieldTopIps(id, { hours: h }),
      fetchShieldClosedUsers(id),
      fetchShieldSharingEvents(id, { hours: h, limit: EVENT_LIMIT }),
      fetchShieldMacScans(id, { hours: h, limit: EVENT_LIMIT }),
      fetchShieldSettings(id).catch(() => null),
    ])
    summary.value = sum && typeof sum === 'object' ? sum : {}
    drySummary.value = dry && typeof dry === 'object' ? dry : {}
    topIps.value = Array.isArray(top) ? top : []
    closedUsers.value = Array.isArray(closed) ? closed : []
    sharingEvents.value = Array.isArray(events) ? events : []
    macScans.value = Array.isArray(macs) ? macs : []
    shieldSettingsSnapshot.value = settings || null
  } catch (error) {
    loadError.value = error?.message || 'Shield activity could not be loaded.'
  } finally {
    loading.value = false
  }
  void loadLog()
}

const openLog = ({ ip = '', decision = '', mode = 'refused' } = {}) => {
  logIp.value = ip
  logDecision.value = decision
  logMode.value = mode
  activeTab.value = 'log'
  void loadLog()
}

const clearLogFilters = () => {
  logIp.value = ''
  logDecision.value = ''
  logMode.value = 'refused'
  void loadLog()
}

const reopen = async (row) => {
  if (!siteId.value || !row?.id) return
  const ok = window.confirm(
    `Reopen ${row.username}?\n\nHave the owner change this account's password first — otherwise the sharers reconnect and Shield closes it again.`,
  )
  if (!ok) return
  reopeningId.value = row.id
  try {
    await reopenShieldClosedUser(siteId.value, row.id)
    notifySuccess(TITLE, `${row.username} reopened on the edge.`)
    await refresh()
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not reopen the account.')
  } finally {
    reopeningId.value = null
  }
}

const syncQuery = () => {
  const next = { ...route.query, siteId: siteId.value || undefined, hours: String(hours.value), tab: activeTab.value }
  if (next.tab === 'overview') delete next.tab
  if (hours.value === 24) delete next.hours
  router.replace({ name: 'shield-analytics', query: next })
}

watch(siteId, (id, prev) => {
  if (!id) return
  syncQuery()
  if (prev !== undefined && prev !== '') clearLogFilters()
  void refresh()
})
watch(hours, () => {
  syncQuery()
  void refresh()
})
watch(activeTab, syncQuery)

onMounted(loadSiteList)
</script>

<style scoped>
.shield-analytics {
  min-width: 0;
}

.shield-an__state {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 18px 16px;
  font-size: 13px;
  color: var(--app-text-muted);
}

.shield-an__state p {
  margin: 0;
}

.shield-an__state--error {
  color: var(--dorian-danger, #e15241);
}

.shield-an__tab-count {
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dorian-warn, #e0a83f) 22%, transparent);
  color: var(--dorian-warn, #e0a83f);
  font-size: 11px;
  line-height: 18px;
  text-align: center;
}

.shield-an__kpi-text {
  font-size: 17px;
  line-height: 1.3;
  overflow-wrap: anywhere;
}

/* Bars (shared look with Firewall L7) */
.url-bars {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.url-bar-row {
  display: grid;
  grid-template-columns: minmax(120px, 34%) 1fr;
  gap: 12px;
  align-items: center;
  padding: 4px 6px;
  border-radius: var(--radius-md);
}

.url-bar-row--btn {
  width: 100%;
  border: 0;
  background: transparent;
  font: inherit;
  text-align: left;
  cursor: pointer;
}

.url-bar-row--btn:hover,
.url-bar-row--btn:focus-visible {
  background: var(--app-surface-muted);
}

.url-bar-label {
  font-size: 12.5px;
  color: var(--app-text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.url-bar-line {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.url-bar-track {
  flex: 1;
  height: 8px;
  border-radius: 999px;
  background: var(--app-surface-muted);
  overflow: hidden;
}

.url-bar-fill {
  display: block;
  height: 100%;
  border-radius: 999px;
  min-width: 2px;
  transition: width 0.25s ease;
}

.url-bar-fill--danger {
  background: linear-gradient(90deg, #ef7a6c 0%, #e15241 100%);
}

.url-bar-fill--l7 {
  background: linear-gradient(90deg, #8fa3b8 0%, #6b7c8f 100%);
}

.url-bar-value {
  min-width: 52px;
  text-align: right;
  font-size: 12.5px;
  color: var(--app-heading);
}

.url-bar-share {
  min-width: 38px;
  text-align: right;
  font-size: 11px;
  color: var(--app-text-muted);
}

/* Tables */
.table-wrap {
  max-height: 360px;
  overflow: auto;
}

.table-wrap--tall {
  max-height: 62vh;
}

.ip-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12.5px;
}

.ip-table th,
.ip-table td {
  padding: 8px 10px;
  text-align: left;
  border-bottom: 0.5px solid var(--app-border);
  vertical-align: middle;
}

.ip-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--app-surface);
  font-family: var(--font-label);
  font-size: var(--type-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.ip-table td {
  color: var(--app-text);
}

.ip-table .t-right {
  text-align: right;
}

.ip-table tr.is-clickable {
  cursor: pointer;
}

.ip-table tr.is-clickable:hover td {
  background: var(--app-surface-muted);
}

.empty-row,
.ip-table td.empty-row {
  margin: 0;
  padding: 18px 0;
  text-align: center;
  font-size: 12.5px;
  color: var(--app-text-muted);
}

.shield-an__when {
  white-space: nowrap;
}

.shield-an__when small {
  display: block;
  font-size: 11px;
  color: var(--app-text-muted);
}

.shield-an__ip {
  padding: 0;
  border: 0;
  background: none;
  color: var(--app-heading);
  font: inherit;
  cursor: pointer;
}

.shield-an__ip:hover {
  color: var(--dorian-viper-400, var(--app-accent));
  text-decoration: underline;
}

.shield-an__path {
  max-width: 340px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--app-text-secondary);
}

.shield-an__reason {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: var(--radius-sm);
  border: 0.5px solid color-mix(in srgb, var(--dorian-danger, #e15241) 35%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-danger, #e15241) 9%, transparent);
  color: var(--app-heading);
  font-size: 11.5px;
  font-weight: 600;
  white-space: nowrap;
}

.shield-an__reason.is-dry,
.shield-an__reason.is-allow {
  border-color: var(--app-border);
  background: var(--app-surface-muted);
  color: var(--app-text-secondary);
}

.shield-an__dry {
  margin-left: 6px;
  font-family: var(--font-label);
  font-size: var(--type-label);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.shield-an__muted {
  font-size: 12px;
  color: var(--app-text-muted);
  white-space: nowrap;
}

.shield-an__link-btn {
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}

/* Log toolbar */
.shield-an__log-tools {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
}

.shield-an__search {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.shield-an__search svg {
  position: absolute;
  left: 10px;
  width: 15px;
  height: 15px;
  color: var(--app-text-muted);
  pointer-events: none;
}

.shield-an__search input {
  width: 200px;
  height: 34px;
  padding: 0 10px 0 32px;
  border: 0.5px solid var(--app-border-strong);
  border-radius: var(--radius-md);
  background: var(--app-surface);
  color: var(--app-heading);
  font: inherit;
  font-size: 13px;
}

.shield-an__search input:focus {
  outline: none;
  border-color: var(--dorian-viper-400, var(--app-accent));
}

.shield-an__seg {
  display: inline-flex;
  padding: 3px;
  gap: 2px;
  border: 0.5px solid var(--app-border);
  border-radius: 9px;
  background: var(--app-surface-muted);
}

.shield-an__seg button {
  height: 28px;
  padding: 0 12px;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--app-text-secondary);
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.shield-an__seg button.active {
  background: var(--app-surface);
  color: var(--app-heading);
  box-shadow: 0 0 0 0.5px var(--app-border-strong);
}

.shield-an__clear {
  height: 30px;
  padding: 0 8px;
  border: 0;
  background: none;
  color: var(--dorian-viper-400, var(--app-accent));
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
}

.shield-an__count {
  margin-left: auto;
}

.shield-an__foot {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--app-text-muted);
}

/* Lists */
.shield-an__list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 360px;
  overflow: auto;
}

.shield-an__list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface);
}

.shield-an__list-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.shield-an__list-main strong {
  font-size: 13px;
  color: var(--app-heading);
}

.shield-an__list-main > span {
  font-size: 12px;
  color: var(--app-text-muted);
}

.shield-an__status {
  display: inline-flex;
  align-items: center;
  height: 18px;
  padding: 0 7px;
  border-radius: 999px;
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.02em;
  background: var(--app-surface-muted);
  color: var(--app-text-secondary);
}

.shield-an__status.is-closed,
.shield-an__status.is-close {
  background: color-mix(in srgb, var(--dorian-warn, #e0a83f) 18%, transparent);
  color: var(--dorian-warn, #e0a83f);
}

.shield-an__status.is-permanent {
  background: color-mix(in srgb, var(--dorian-danger, #e15241) 16%, transparent);
  color: var(--dorian-danger, #e15241);
}

.shield-an__status.is-open,
.shield-an__status.is-reopen {
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 16%, transparent);
  color: var(--dorian-viper-400, #3fbd85);
}

@media (max-width: 760px) {
  /* Filters: site full width, then range, then "Last …" and Refresh on one row. */
  .shield-analytics > .dash-filterbar .dash-filter-field,
  .shield-analytics > .dash-filterbar .dash-select {
    width: 100%;
    min-width: 0;
  }

  .shield-analytics > .dash-filterbar .dash-range-pill {
    flex: 1 1 0;
  }

  .shield-analytics > .dash-filterbar .dash-filter-summary {
    flex: 1 1 auto;
    width: auto;
    align-self: center;
  }

  .shield-analytics > .dash-filterbar .dash-filter-apply {
    margin-left: auto;
  }

  .shield-an__search input {
    width: 100%;
  }

  .shield-an__search {
    flex: 1 1 100%;
  }

  .shield-an__count {
    margin-left: 0;
  }
}
</style>
