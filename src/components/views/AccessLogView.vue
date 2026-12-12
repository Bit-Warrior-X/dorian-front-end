<template>
  <div class="dashboard-view access-log-view" :aria-busy="isLoading">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h1>Live access</h1>
        <p>Live tail of HTTP access log lines from one edge. Time range only filters already-loaded lines.</p>
      </div>
      <div class="dash-topbar__right dash-topbar__links">
        <div class="status-indicator" :class="statusClass" role="status">
          <span class="status-dot" aria-hidden="true"></span>
          <span>{{ status }}</span>
        </div>
        <AppTopbarActions />
      </div>
    </header>

    <AnalyticsGroupNav />

    <div class="dash-filterbar">
      <div class="dash-filter-field">
        <label for="access-server">Edge</label>
        <select id="access-server" v-model="selectedServer" class="dash-select" :disabled="isLoading">
          <option v-for="server in serverOptions" :key="server.value" :value="server.value">
            {{ server.label }}
          </option>
        </select>
      </div>
      <div class="dash-filter-field">
        <label for="access-site">Site</label>
        <select id="access-site" v-model="selectedSite" class="dash-select" :disabled="isLoading">
          <option v-for="site in siteOptions" :key="site.value" :value="site.value">
            {{ site.label }}
          </option>
        </select>
      </div>
      <div class="dash-filter-field dash-filter-field--grow">
        <label for="access-search">Search</label>
        <input
          id="access-search"
          v-model="searchQuery"
          type="text"
          class="dash-input"
          placeholder="Host, path, IP…"
          :disabled="isLoading"
        />
      </div>
      <div class="dash-filter-field">
        <label for="access-status">Status</label>
        <input
          id="access-status"
          v-model="statusFilter"
          type="text"
          class="dash-input dash-input--sm"
          placeholder="200, 4xx…"
          :disabled="isLoading"
        />
      </div>
      <div class="dash-filter-field">
        <label for="access-lines">Lines</label>
        <select id="access-lines" v-model="linesLimit" class="dash-select" :disabled="isLoading">
          <option value="100">100</option>
          <option value="200">200</option>
          <option value="1000">1000</option>
        </select>
      </div>
      <div class="dash-filter-field">
        <label>Filter loaded lines</label>
        <div class="dash-range-pills">
          <button
            v-for="time in timeRanges"
            :key="time.value"
            type="button"
            class="dash-range-pill"
            :class="{ active: selectedTimeRange === time.value && !isCustomRange }"
            :disabled="isLoading"
            @click="selectTimeRange(time.value)"
          >
            {{ time.label }}
          </button>
          <button
            type="button"
            class="dash-range-pill dash-range-pill--custom"
            :class="{ active: isCustomRange }"
            :disabled="isLoading"
            @click="showCustomDialog = true"
          >
            Custom
          </button>
        </div>
      </div>
      <div class="dash-filter-summary">
        <span class="dash-live-dot" aria-hidden="true"></span>
        {{ timeRangeLabel }}
      </div>
      <div class="filter-actions">
        <button
          type="button"
          class="dash-filter-apply dash-filter-apply--ghost"
          :class="{ paused: isPaused }"
          :disabled="isLoading"
          @click="togglePause"
        >
          {{ isPaused ? 'Resume' : 'Pause' }}
        </button>
        <button type="button" class="dash-filter-apply" :disabled="isLoading" @click="exportCsv">
          Export shown
        </button>
      </div>
    </div>

    <div
      v-if="isLoading"
      class="dash-loading-overlay"
      role="status"
      aria-live="polite"
    >
      <div class="dash-loading-overlay__content">
        <span class="dash-spinner" aria-hidden="true"></span>
        <span class="dash-loading-overlay__label">{{ loadingLabel }}</span>
      </div>
    </div>

    <section class="dash-kpi-strip" aria-label="Access log summary">
      <article
        v-for="metric in metricCards"
        :key="metric.label"
        class="dash-kpi"
        :class="`dash-kpi--${metric.tone}`"
      >
        <span class="dash-kpi__label">{{ metric.label }}</span>
        <span class="dash-kpi__value num">{{ metric.value }}</span>
      </article>
    </section>

    <section class="dash-grid12 access-log-grid">
      <div class="dash-panel c-12 log-panel dash-chart-panel dash-chart-panel--info">
        <div class="dash-panel-head">
          <div>
            <h3>Live stream</h3>
            <p class="dash-panel-desc">Newest entries first · {{ visibleLogs.length }} shown</p>
          </div>
        </div>
        <div class="log-table-container">
          <table class="log-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>IP address</th>
                <th>Method</th>
                <th>Host</th>
                <th>URL</th>
                <th>Status</th>
                <th>Size</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="entry in visibleLogs" :key="entry.id">
                <td class="num">{{ entry.timestampLabel }}</td>
                <td class="num">{{ entry.ipAddress }}</td>
                <td>
                  <span :class="['badge', entry.methodClass]">{{ entry.method }}</span>
                </td>
                <td class="host-cell" :title="entry.host">{{ entry.host || '-' }}</td>
                <td class="url-cell" :title="entry.url">{{ entry.url }}</td>
                <td>
                  <span :class="['badge', entry.statusClass]">{{ entry.status }}</span>
                </td>
                <td class="num">{{ entry.sizeLabel }}</td>
              </tr>
              <tr v-if="!visibleLogs.length">
                <td colspan="7" class="empty-row">{{ emptyLabel }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <div v-modal="() => { showCustomDialog = false }" v-if="showCustomDialog" class="dialog-overlay" @click.self="showCustomDialog = false">
      <div class="dialog-content">
        <div class="dialog-header">
          <h3>Custom time range</h3>
          <button type="button" class="dialog-close" aria-label="Close" @click="showCustomDialog = false">
            <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="18" height="18">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="dialog-body">
          <div class="dialog-form-group">
            <label>Start date &amp; time</label>
            <input v-model="customStartDate" type="datetime-local" class="dialog-input" />
          </div>
          <div class="dialog-form-group">
            <label>End date &amp; time</label>
            <input v-model="customEndDate" type="datetime-local" class="dialog-input" />
          </div>
        </div>
        <div class="dialog-footer">
          <button type="button" class="dialog-btn cancel-btn" @click="showCustomDialog = false">Cancel</button>
          <button type="button" class="dialog-btn apply-btn" @click="applyCustomRange">Apply</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import AnalyticsGroupNav from '@/components/AnalyticsGroupNav.vue'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import { fetchServers } from '@/api/servers'
import { fetchSites } from '@/api/sites'
import { resolveApiBaseUrl } from '@/api/client'
import { auth } from '@/stores/auth'
import { notifyError } from '@/utils/notify'

const ACCESS_LOG_TITLE = 'Live access'
const searchQuery = ref('')
const selectedTimeRange = ref('1h')
const statusFilter = ref('')
const linesLimit = ref('100')
const isPaused = ref(false)
const status = ref('No data')
const showCustomDialog = ref(false)
const isCustomRange = ref(false)
const customStartDate = ref('')
const customEndDate = ref('')
const isFilterBusy = ref(false)
const selectedServer = ref('')
const selectedSite = ref('all')
const serverList = ref([])
const sites = ref([])
const logs = ref([])
const wsRef = ref(null)
const wsToken = ref(0)

// Connecting no longer blocks the page: the status pill and the empty row say it.
const isLoading = computed(() => isFilterBusy.value)
const loadingLabel = computed(() => (isFilterBusy.value ? 'Applying time range…' : 'Loading…'))

const emptyLabel = computed(() => {
  switch (status.value) {
    case 'Connecting': return 'Connecting to the edge log stream…'
    case 'Live': return 'Waiting for requests…'
    case 'Paused': return 'Stream paused. Resume to see new requests.'
    case 'Error': return 'The log stream is not connected. Check the edge is online, then select it again.'
    case 'Disconnected': return 'Stream disconnected. Select the edge again to reconnect.'
    case 'No data': return 'Select an edge to stream its access log.'
    default: return 'No log entries yet.'
  }
})

const CONNECT_TIMEOUT_MS = 20000
let connectTimer = null
const clearConnectTimer = () => {
  if (connectTimer) {
    clearTimeout(connectTimer)
    connectTimer = null
  }
}

const timeRanges = [
  { label: '15M', value: '15m' },
  { label: '1H', value: '1h' },
  { label: '6H', value: '6h' },
  { label: '24H', value: '24h' },
  { label: '7D', value: '7d' },
]

const serverOptions = computed(() => {
  let list = serverList.value
  if (selectedSite.value !== 'all') {
    const site = sites.value.find((item) => String(item.id) === selectedSite.value)
    const allowed = new Set((site?.serverIds || []).map((id) => Number(id)))
    list = list.filter((server) => allowed.has(Number(server.id)))
  }
  return [
    { label: 'Select an edge', value: '' },
    ...list.map((server) => ({
      label: server.name || `Server ${server.id}`,
      value: String(server.id),
    })),
  ]
})

const siteOptions = computed(() => {
  let list = sites.value
  if (selectedServer.value) {
    const serverId = Number(selectedServer.value)
    list = list.filter(
      (site) =>
        Array.isArray(site.serverIds) && site.serverIds.some((id) => Number(id) === serverId),
    )
  }
  return [
    { label: 'All sites', value: 'all' },
    ...list.map((site) => ({
      label: site.domain || `Site ${site.id}`,
      value: String(site.id),
    })),
  ]
})

const selectedSiteRecord = computed(() => {
  if (selectedSite.value === 'all') return null
  return sites.value.find((site) => String(site.id) === selectedSite.value) || null
})

const normalizeHost = (value) =>
  String(value || '')
    .trim()
    .toLowerCase()
    .replace(/^www\./, '')

const isIpLike = (value) => {
  const text = String(value || '').trim()
  if (!text) return false
  if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(text)) return true
  return text.includes(':')
}

const statusClass = computed(() => {
  const statusLower = status.value.toLowerCase()
  if (statusLower === 'live') return 'status-live'
  if (statusLower === 'paused') return 'status-paused'
  if (statusLower === 'connecting') return 'status-connecting'
  if (statusLower === 'error') return 'status-error'
  if (statusLower === 'disconnected' || statusLower === 'no data') {
    return 'status-idle'
  }
  return ''
})

const timeRangeLabel = computed(() => {
  if (isCustomRange.value && customStartDate.value && customEndDate.value) {
    return `${customStartDate.value.replace('T', ' ')} → ${customEndDate.value.replace('T', ' ')}`
  }
  const found = timeRanges.find((range) => range.value === selectedTimeRange.value)
  return found ? found.label : 'All'
})

const formatNumber = (value) => {
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return '0'
  return numeric.toLocaleString()
}

const metricCards = computed(() => [
  { label: 'Lines shown', value: formatNumber(stats.value.total), tone: 'total' },
  { label: '2xx responses', value: formatNumber(stats.value.success), tone: 'ok' },
  { label: '3xx responses', value: formatNumber(stats.value.redirect), tone: 'info' },
  { label: '4xx errors', value: formatNumber(stats.value.clientError), tone: 'warn' },
  { label: '5xx errors', value: formatNumber(stats.value.serverError), tone: 'danger' },
])

const selectTimeRange = async (value) => {
  isFilterBusy.value = true
  selectedTimeRange.value = value
  isCustomRange.value = false
  await nextTick()
  window.setTimeout(() => {
    isFilterBusy.value = false
  }, 120)
}

const applyCustomRange = async () => {
  if (!customStartDate.value || !customEndDate.value) return
  isFilterBusy.value = true
  isCustomRange.value = true
  selectedTimeRange.value = 'custom'
  showCustomDialog.value = false
  await nextTick()
  window.setTimeout(() => {
    isFilterBusy.value = false
  }, 120)
}

const togglePause = () => {
  isPaused.value = !isPaused.value
  if (isPaused.value) {
    status.value = 'Paused'
    return
  }
  if (wsRef.value?.readyState === WebSocket.OPEN) {
    status.value = 'Live'
  } else {
    connectStream()
  }
}

const getWsBaseUrl = async () => {
  const base = await resolveApiBaseUrl()
  const parsed = new URL(base, window.location.origin)
  parsed.protocol = parsed.protocol === 'https:' ? 'wss:' : 'ws:'
  return parsed.origin
}

const disconnectStream = () => {
  clearConnectTimer()
  if (wsRef.value) {
    wsRef.value.close()
    wsRef.value = null
  }
  wsToken.value += 1
}

const connectStream = async () => {
  disconnectStream()
  logs.value = []
  const serverId = Number(selectedServer.value)
  if (!serverId) {
    status.value = 'No data'
    return
  }

  status.value = 'Connecting'
  const token = wsToken.value
  clearConnectTimer()
  connectTimer = setTimeout(() => {
    connectTimer = null
    if (wsToken.value !== token || status.value !== 'Connecting') return
    status.value = 'Error'
    notifyError(ACCESS_LOG_TITLE, 'The edge did not answer within 20 seconds.')
    if (wsRef.value) {
      wsRef.value.close()
      wsRef.value = null
    }
  }, CONNECT_TIMEOUT_MS)
  try {
    const baseUrl = await getWsBaseUrl()
    if (wsToken.value !== token) return
    const wsUrl = new URL(`${baseUrl}/servers/${serverId}/access-log/stream`)
    wsUrl.searchParams.set('lines', linesLimit.value)
    // Browser WebSocket cannot send Authorization headers; pass JWT as query param.
    const accessToken = auth.state.token || null
    if (!accessToken) {
      status.value = 'Error'
      notifyError(ACCESS_LOG_TITLE, 'Sign in again to stream access logs.')
      return
    }
    wsUrl.searchParams.set('access_token', accessToken)
    const socket = new WebSocket(wsUrl.toString())
    wsRef.value = socket

    socket.onopen = () => {
      if (wsToken.value !== token) return
      clearConnectTimer()
      status.value = isPaused.value ? 'Paused' : 'Live'
    }

    socket.onmessage = (event) => {
      if (wsToken.value !== token) return
      let payload = null
      try {
        payload = JSON.parse(event.data)
      } catch {
        payload = { line: event.data }
      }
      const err = payload?.Error ?? payload?.error
      const msg = payload?.Message ?? payload?.message
      // Backend error payloads use { error, message }; log frames use { line }.
      if ((err || msg) && payload?.line == null && payload?.Line == null) {
        status.value = 'Error'
        notifyError(ACCESS_LOG_TITLE, msg || err || 'The access log stream could not be started.')
        if (wsRef.value) {
          wsRef.value.close()
          wsRef.value = null
        }
        return
      }
      if (isPaused.value) return
      const line = payload?.line ?? payload?.Line
      if (line) {
        appendLogLine(line)
      }
    }

    socket.onerror = () => {
      if (wsToken.value !== token) return
      clearConnectTimer()
      // Already reported (timeout or server error frame): one toast is enough.
      if (status.value === 'Error') return
      status.value = 'Error'
      notifyError(ACCESS_LOG_TITLE, 'The access log stream could not be connected.')
    }

    socket.onclose = (event) => {
      if (wsToken.value !== token) return
      wsRef.value = null
      if (status.value === 'Paused') return
      if (event.code === 1000) {
        status.value = 'Disconnected'
        return
      }
      // 1006 / abnormal close often means auth or proxy rejected the upgrade (e.g. 401).
      if (status.value === 'Connecting' || status.value === 'Error') {
        status.value = 'Error'
      } else {
        status.value = 'Disconnected'
      }
    }
  } catch (error) {
    status.value = 'Error'
    notifyError(ACCESS_LOG_TITLE, error?.message || 'The access log stream could not be connected.')
  }
}

const appendLogLine = (line) => {
  const parsed = parseLogLine(line)
  logs.value.push(parsed)

  const limit = Number(linesLimit.value) || 100
  const maxBuffer = Math.max(500, limit * 2)
  if (logs.value.length > maxBuffer) {
    logs.value.splice(0, logs.value.length - maxBuffer)
  }
}

const parseLogLine = (line) => {
  const parsed = parseNginxLine(line)
  const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
  if (!parsed) {
    return {
      id,
      rawLine: line,
      timestamp: new Date(),
      timestampLabel: new Date().toLocaleString(),
      ipAddress: '-',
      method: '-',
      methodClass: '',
      url: line,
      host: '',
      status: '-',
      statusClass: '',
      sizeLabel: '-',
    }
  }

  const statusValue = parsed.status || '-'
  return {
    id,
    rawLine: line,
    timestamp: parsed.timestamp || new Date(),
    timestampLabel: parsed.timestampLabel || '-',
    ipAddress: parsed.ipAddress || '-',
    method: parsed.method || '-',
    methodClass: parsed.method ? `method-${parsed.method.toLowerCase()}` : '',
    url: parsed.url || '-',
    host: parsed.host || '',
    status: statusValue,
    statusClass: parsed.status ? statusBadgeClass(parsed.status) : '',
    sizeLabel: formatBytes(parsed.bytes),
  }
}

const statusBadgeClass = (code) => {
  const numeric = Number(code)
  if (!Number.isFinite(numeric)) return ''
  if (numeric >= 500) return 'status-5xx'
  if (numeric >= 400) return 'status-4xx'
  if (numeric >= 300) return 'status-3xx'
  if (numeric >= 200) return 'status-2xx'
  return ''
}

const formatBytes = (value) => {
  const numeric = Number(value)
  if (!Number.isFinite(numeric) || value === '' || value == null) return '-'
  if (numeric < 1000) return `${numeric} B`
  const units = ['KB', 'MB', 'GB']
  let current = numeric / 1000
  let index = 0
  while (current >= 1000 && index < units.length - 1) {
    current /= 1000
    index += 1
  }
  return `${current.toFixed(current >= 10 ? 0 : 1)} ${units[index]}`
}

const parseNginxLine = (line) => {
  const raw = String(line ?? '')
  // Optional leading $host before the usual combined format:
  // example.com 1.2.3.4 - - [time] "GET /path HTTP/1.1" 200 ...
  const withHost = raw.match(
    /^(\S+)\s+(\S+) \S+ \S+ \[([^\]]+)\] "((?:\\.|[^"\\])*)" (\d{3})(?: (\d+|-))?/,
  )
  const combined = raw.match(/^(\S+) \S+ \S+ \[([^\]]+)\] "((?:\\.|[^"\\])*)" (\d{3})(?: (\d+|-))?/)

  let ipAddress = ''
  let timeLocal = ''
  let request = ''
  let statusCode = ''
  let bytes = ''
  let host = ''

  if (withHost && !isIpLike(withHost[1]) && isIpLike(withHost[2])) {
    ;[, host, ipAddress, timeLocal, request, statusCode, bytes] = withHost
  } else if (combined) {
    ;[, ipAddress, timeLocal, request, statusCode, bytes] = combined
    // Edge format: ... "referer" "user-agent" "host"
    const quoted = raw.match(/"((?:\\.|[^"\\])*)"/g) || []
    if (quoted.length >= 4) {
      const lastField = quoted[quoted.length - 1].slice(1, -1)
      if (lastField && lastField !== '-' && lastField !== '_') host = lastField
    }
  } else {
    return null
  }

  const timestamp = parseNginxTime(timeLocal)
  const { method, url } = parseNginxRequest(request)
  if (!host) {
    host = hostFromUrl(url)
  }

  return {
    ipAddress,
    method,
    url,
    host: normalizeHost(host),
    status: statusCode,
    bytes: bytes === '-' ? '' : bytes,
    timestamp,
    timestampLabel: timestamp ? timestamp.toLocaleString() : timeLocal,
  }
}

const hostFromUrl = (value) => {
  const raw = String(value || '').trim()
  if (!raw || raw === '-') return ''
  try {
    if (raw.includes('://')) {
      return normalizeHost(new URL(raw).hostname)
    }
  } catch {
    /* ignore */
  }
  return ''
}

const entryMatchesSelectedSite = (entry) => {
  const site = selectedSiteRecord.value
  if (!site) return true
  const domain = normalizeHost(site.domain)
  if (!domain) return false

  const host = normalizeHost(entry.host)
  if (host && (host === domain || host.endsWith(`.${domain}`))) return true

  const haystack = `${entry.url || ''} ${entry.rawLine || ''}`.toLowerCase()
  return haystack.includes(domain)
}

const parseNginxRequest = (request) => {
  const raw = String(request ?? '')
  if (!raw.trim()) {
    return { method: '-', url: '-' }
  }

  const httpMatch = raw.match(/^(\S+)\s+(\S+)\s+HTTP\/[\d.]+$/i)
  if (httpMatch) {
    return { method: httpMatch[1], url: httpMatch[2] }
  }

  if (/^\\x16\\x03\\x01/i.test(raw)) {
    return { method: 'TLS', url: raw }
  }

  return { method: 'RAW', url: raw }
}

const parseNginxTime = (value) => {
  const match = value.match(
    /(\d{2})\/(\w{3})\/(\d{4}):(\d{2}):(\d{2}):(\d{2}) ([+-]\d{4})/,
  )
  if (!match) return null
  const [, day, month, year, hour, minute, second, tz] = match
  const monthIndex = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ].indexOf(month)
  if (monthIndex < 0) return null
  const offsetSign = tz.startsWith('-') ? -1 : 1
  const offsetHours = Number(tz.slice(1, 3))
  const offsetMinutes = Number(tz.slice(3, 5))
  const offsetMs = offsetSign * (offsetHours * 60 + offsetMinutes) * 60 * 1000
  const utc =
    Date.UTC(Number(year), monthIndex, Number(day), Number(hour), Number(minute), Number(second)) -
    offsetMs
  return new Date(utc)
}

const filteredLogs = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  const statusQuery = statusFilter.value.trim()
  const range = selectedTimeRange.value
  const now = Date.now()

  const rangeMs = (() => {
    if (range === '15m') return 15 * 60 * 1000
    if (range === '1h') return 60 * 60 * 1000
    if (range === '6h') return 6 * 60 * 60 * 1000
    if (range === '24h') return 24 * 60 * 60 * 1000
    if (range === '7d') return 7 * 24 * 60 * 60 * 1000
    return null
  })()

  const customStart = customStartDate.value ? new Date(customStartDate.value).getTime() : null
  const customEnd = customEndDate.value ? new Date(customEndDate.value).getTime() : null

  return logs.value.filter((entry) => {
    const matchesQuery =
      !query ||
      entry.ipAddress.toLowerCase().includes(query) ||
      entry.url.toLowerCase().includes(query) ||
      entry.method.toLowerCase().includes(query) ||
      (entry.host || '').toLowerCase().includes(query) ||
      entry.rawLine?.toLowerCase().includes(query)

    let matchesStatus = true
    if (statusQuery) {
      const normalized = statusQuery.toLowerCase()
      const statusText = String(entry.status)
      if (normalized.endsWith('xx')) {
        const bucket = Number(normalized.replace('xx', ''))
        const code = Number(statusText)
        matchesStatus = Number.isFinite(code) && Math.floor(code / 100) === bucket
      } else {
        matchesStatus = statusText.startsWith(normalized)
      }
    }

    let matchesTime = true
    const entryTime = entry.timestamp?.getTime?.()
    if (isCustomRange.value && customStart && customEnd && entryTime) {
      matchesTime = entryTime >= customStart && entryTime <= customEnd
    } else if (rangeMs) {
      matchesTime = !entryTime || entryTime >= now - rangeMs
    }

    return matchesQuery && matchesStatus && matchesTime && entryMatchesSelectedSite(entry)
  })
})

const visibleLogs = computed(() => {
  const limit = Number(linesLimit.value) || 100
  return filteredLogs.value.slice(-limit).reverse()
})

const exportCsv = () => {
  if (!visibleLogs.value.length) {
    notifyError(ACCESS_LOG_TITLE, 'There are no log entries to export.')
    return
  }

  const resolveServerName = () => {
    const currentId = String(selectedServer.value || '')
    const server = serverList.value.find((item) => String(item.id) === currentId)
    return server?.name || (currentId ? `server_${currentId}` : 'server')
  }

  const sanitizeName = (value) =>
    String(value)
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .toLowerCase()

  const escapeCsv = (value) => {
    const text = String(value ?? '')
    if (/[",\n]/.test(text)) {
      return `"${text.replace(/"/g, '""')}"`
    }
    return text
  }

  const header = ['Timestamp', 'IP Address', 'Method', 'Host', 'URL', 'Status', 'Size']
  const rows = visibleLogs.value.map((entry) =>
    [
      entry.timestampLabel,
      entry.ipAddress,
      entry.method,
      entry.host,
      entry.url,
      entry.status,
      entry.sizeLabel,
    ]
      .map(escapeCsv)
      .join(','),
  )
  const csv = [header.join(','), ...rows].join('\n')

  const now = new Date()
  const pad = (val) => String(val).padStart(2, '0')
  const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  const filename = `${sanitizeName(resolveServerName())}_${timestamp}.csv`

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

const stats = computed(() => {
  const total = filteredLogs.value.length
  let success = 0
  let redirect = 0
  let clientError = 0
  let serverError = 0

  filteredLogs.value.forEach((entry) => {
    const code = Number(entry.status)
    if (!Number.isFinite(code)) return
    if (code >= 200 && code < 300) success += 1
    else if (code >= 300 && code < 400) redirect += 1
    else if (code >= 400 && code < 500) clientError += 1
    else if (code >= 500) serverError += 1
  })

  return { total, success, redirect, clientError, serverError }
})

const loadServers = async () => {
  try {
    const list = await fetchServers()
    serverList.value = Array.isArray(list) ? list : []
    if (!selectedServer.value && serverList.value.length) {
      selectedServer.value = String(serverList.value[0].id)
    }
  } catch (error) {
    notifyError(ACCESS_LOG_TITLE, error?.message || 'The servers could not be loaded.')
  }
}

const loadSites = async () => {
  try {
    const list = await fetchSites()
    sites.value = Array.isArray(list) ? list : []
  } catch (error) {
    console.error('Failed to load sites', error)
    sites.value = []
  }
}

watch(selectedServer, () => {
  if (selectedSite.value !== 'all') {
    const stillValid = siteOptions.value.some((option) => option.value === selectedSite.value)
    if (!stillValid) selectedSite.value = 'all'
  }
  connectStream()
})

watch(selectedSite, () => {
  if (!selectedServer.value) {
    const firstServer = serverOptions.value.find((option) => option.value !== '')
    if (firstServer) selectedServer.value = firstServer.value
    return
  }
  const stillValid = serverOptions.value.some((option) => option.value === selectedServer.value)
  if (!stillValid) {
    selectedServer.value =
      serverOptions.value.find((option) => option.value !== '')?.value || ''
  }
})

watch(linesLimit, () => {
  if (wsRef.value) {
    connectStream()
  }
})

onMounted(async () => {
  await Promise.all([loadServers(), loadSites()])
  if (selectedServer.value && !wsRef.value && status.value !== 'Connecting') {
    connectStream()
  }
})

onBeforeUnmount(() => {
  disconnectStream()
})
</script>

<style scoped>
.access-log-view {
  max-width: 1680px;
  width: 100%;
  margin: 0 auto;
  /* Fill the main content area (no shell topbar on this route). */
  height: calc(100dvh - (2 * var(--space-page-y, 22px)));
  max-height: calc(100dvh - (2 * var(--space-page-y, 22px)));
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 12px !important;
  flex: 1 1 auto;
  overflow: hidden;
  box-sizing: border-box;
}

.access-log-view :deep(.dash-topbar),
.access-log-view :deep(.dash-filterbar),
.access-log-view > .dash-topbar,
.access-log-view > .dash-filterbar,
.access-log-view > .dash-kpi-strip {
  flex-shrink: 0;
}

.access-log-grid {
  flex: 1 1 auto;
  min-height: 0;
  display: flex !important;
  grid-template-columns: none !important;
  overflow: hidden;
}

.access-log-grid > .log-panel {
  flex: 1 1 auto;
  width: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
}


.dash-filter-field--grow {
  flex: 1 1 180px;
  min-width: 160px;
}

.dash-input {
  border: 1px solid var(--app-input-border);
  border-radius: var(--radius-md);
  /* 7px matches .dash-select, so inputs and selects share one height. */
  padding: 7px 10px;
  font-size: var(--type-base);
  background: var(--app-input-bg);
  color: var(--app-text);
  outline: none;
  min-width: 140px;
}

.dash-input--sm {
  min-width: 110px;
  max-width: 140px;
}

.dash-input:focus {
  border-color: var(--app-accent);
  box-shadow: 0 0 0 3px var(--app-accent-soft);
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

/* The range readout sits beside the pills (centred on them), not adrift
   halfway to the actions. */
.access-log-view .dash-filter-summary {
  margin-left: 0;
  align-self: flex-end;
  min-height: 34px;
}

.dash-filter-apply--ghost {
  background: transparent;
  color: var(--app-text-secondary);
  border: 1px solid var(--app-border-strong);
}

.dash-filter-apply--ghost:hover,
.dash-filter-apply--ghost.paused {
  border-color: var(--app-accent);
  color: var(--app-accent);
  background: var(--app-accent-soft);
}

.status-indicator {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: var(--type-caption);
  font-weight: 600;
}

.status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  animation: access-pulse 2s ease-in-out infinite;
}

.status-live {
  background: rgba(63, 189, 133, 0.14);
  color: var(--dorian-viper-400, #3fbd85);
}

.status-live .status-dot {
  background: #3fbd85;
}

.status-paused {
  background: rgba(224, 168, 63, 0.14);
  color: var(--dorian-warn, #e0a83f);
}

.status-paused .status-dot {
  background: #e0a83f;
  animation: none;
}

.status-connecting {
  background: rgba(91, 157, 240, 0.14);
  color: var(--dorian-l4, #5b9df0);
}

.status-connecting .status-dot {
  background: #5b9df0;
}

.status-error {
  background: color-mix(in srgb, var(--dorian-danger, #e15241) 14%, transparent);
  color: var(--dorian-danger, #e15241);
}

.status-error .status-dot {
  background: var(--dorian-danger, #e15241);
  animation: none;
}

.status-idle {
  background: rgba(139, 151, 143, 0.14);
  color: var(--app-text-muted, #8b978f);
}

.status-idle .status-dot {
  background: #8b978f;
  animation: none;
}

@keyframes access-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
}

.log-panel {
  min-height: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.log-panel :deep(.dash-panel-head),
.log-panel .dash-panel-head {
  flex-shrink: 0;
}

.log-table-container {
  flex: 1 1 auto;
  min-height: 0;
  height: 100%;
  overflow: auto;
  border: 1px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted);
}

.log-table {
  width: 100%;
  border-collapse: collapse;
  font-size: var(--type-caption);
}

.log-table th,
.log-table td {
  padding: 9px 12px;
  text-align: left;
  border-bottom: 1px solid var(--app-border);
  vertical-align: top;
}

.log-table th {
  position: sticky;
  top: 0;
  z-index: 1;
  background: var(--app-surface);
  font-family: var(--font-label);
  font-size: var(--type-label);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.log-table td {
  color: var(--app-text);
}

.log-table tbody tr:hover {
  background: var(--app-accent-soft);
}

.url-cell {
  max-width: 420px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
}

.host-cell {
  max-width: 200px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--app-text-muted);
}

.empty-row {
  text-align: center !important;
  color: var(--app-text-muted);
  padding: 28px 12px !important;
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.method-get,
.method-head,
.method-options {
  background: rgba(91, 157, 240, 0.16);
  color: var(--dorian-l4, #5b9df0);
}

.method-post,
.method-put,
.method-patch {
  background: rgba(63, 189, 133, 0.16);
  color: var(--dorian-viper-400, #3fbd85);
}

.method-delete {
  background: rgba(225, 82, 65, 0.16);
  color: var(--dorian-danger, #e15241);
}

.method-tls,
.method-raw {
  background: rgba(176, 140, 240, 0.16);
  color: var(--dorian-l7, #b08cf0);
}

.status-2xx {
  background: rgba(79, 189, 122, 0.16);
  color: var(--dorian-success, #4fbd7a);
}

.status-3xx {
  background: rgba(91, 157, 240, 0.16);
  color: var(--dorian-l4, #5b9df0);
}

.status-4xx {
  background: rgba(224, 168, 63, 0.16);
  color: var(--dorian-warn, #e0a83f);
}

.status-5xx {
  background: rgba(225, 82, 65, 0.16);
  color: var(--dorian-danger, #e15241);
}

.dialog-overlay {
  position: fixed;
  inset: 0;
  background: var(--app-overlay);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.dialog-content {
  background: var(--app-surface-solid);
  border: 1px solid var(--app-border-strong);
  border-radius: var(--radius-xl);
  box-shadow: 0 20px 60px var(--app-shadow);
  width: 90%;
  max-width: 500px;
}

.dialog-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 1px solid var(--app-border-strong);
}

.dialog-header h3 {
  margin: 0;
  font-size: var(--type-section-title);
  font-weight: 700;
  color: var(--app-heading);
}

.dialog-close {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  color: var(--app-text-muted);
}

.dialog-body {
  padding: 20px 24px;
}

.dialog-form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 16px;
}

.dialog-form-group label {
  font-size: var(--type-caption);
  color: var(--app-text-secondary);
}

.dialog-input {
  padding: 10px 12px;
  border: 1px solid var(--app-input-border);
  border-radius: var(--radius-md);
  font-size: var(--type-base);
  outline: none;
  background: var(--app-input-bg);
  color: var(--app-text);
}

.dialog-input:focus {
  border-color: var(--app-accent);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 24px 20px;
}

.dialog-btn {
  padding: 8px 16px;
  border: none;
  border-radius: var(--radius-md);
  font-size: var(--type-base);
  font-weight: 600;
  cursor: pointer;
}

.cancel-btn {
  background: var(--app-surface-hover);
  color: var(--app-text-secondary);
}

.apply-btn {
  background: var(--app-btn-primary-bg);
  color: #fff;
}

.apply-btn:hover {
  background: var(--app-btn-primary-hover);
}

@media (max-width: 900px) {
  .filter-actions {
    margin-left: 0;
    width: 100%;
  }

  .url-cell {
    max-width: 220px;
  }

  /* Five tiles: 3 + 2 on a 6-column grid instead of 2-2-1. */
  .dash-kpi-strip {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .dash-kpi-strip > * {
    grid-column: span 2;
  }

  .dash-kpi-strip > :nth-child(n + 4) {
    grid-column: span 3;
  }
}

/* Phones: 2 + 2, with the last tile across the row. */
@media (max-width: 640px) {
  .dash-kpi-strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .dash-kpi-strip > *,
  .dash-kpi-strip > :nth-child(n + 4) {
    grid-column: auto;
  }

  .dash-kpi-strip > :last-child:nth-child(odd) {
    grid-column: 1 / -1;
  }
}
</style>
