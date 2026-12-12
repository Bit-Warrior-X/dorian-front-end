<template>
  <div class="dashboard-view ord-view orders-view">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h1>Orders</h1>
        <p>{{ isAdmin ? 'Checkout, invoices, payments, and setup for customer services.' : 'Buy or renew protection. Each completed order activates or extends a service.' }}</p>
      </div>
      <div class="dash-topbar__right">
        <router-link class="ord-cta-btn" :to="{ name: 'order-new' }">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New order
        </router-link>
        <AppTopbarActions />
      </div>
    </header>

    <div class="dash-kpi-strip ov-stages" role="tablist" aria-label="Order stage">
      <button
        v-for="stage in stageCards"
        :key="stage.id"
        type="button"
        role="tab"
        :aria-selected="stageFilter === stage.id"
        :class="['dash-kpi', stage.toneClass, { 'is-active': stageFilter === stage.id }]"
        @click="toggleStage(stage.id)"
      >
        <span class="dash-kpi__label">{{ stage.label }}</span>
        <span class="dash-kpi__value">{{ stage.count }}</span>
        <span class="dash-kpi__hint">{{ stage.hint }}</span>
      </button>
    </div>

    <nav v-if="isAdmin" class="dash-tabbar" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="['dash-tab', { active: tab === t.id }]" @click="setTab(t.id)">
        {{ t.label }}
        <span v-if="t.id === 'queue' && queue.length" class="dash-count-tag">{{ queue.length }}</span>
      </button>
    </nav>

    <!-- Orders list / queue -->
    <template v-if="tab === 'orders' || tab === 'queue'">
      <div class="dash-filterbar">
        <div class="dash-filter-field">
          <label for="ord-status">Exact status</label>
          <select id="ord-status" v-model="statusFilter" class="dash-select">
            <option value="">{{ tab === 'queue' ? 'Any in queue' : stageFilter ? 'Any in this stage' : 'All statuses' }}</option>
            <option v-for="(meta, key) in statusOptions" :key="key" :value="key">{{ meta.label }}</option>
          </select>
        </div>
        <div class="dash-filter-field ov-search">
          <label for="ord-search">Search</label>
          <input id="ord-search" v-model.trim="search" class="ord-input ord-input--sm" placeholder="Order #, invoice, domain, edge, customer" />
        </div>
        <button v-if="stageFilter || statusFilter || search" type="button" class="ghost-btn" @click="clearFilters">Clear</button>
        <button type="button" class="secondary-btn ov-refresh" :disabled="loading" @click="load">Refresh</button>
      </div>

      <section class="dash-panel">
        <div v-if="loading && !orders.length" class="ord-empty"><span class="dash-spinner" /></div>
        <div v-else-if="loadError" class="ord-error">{{ loadError }}</div>
        <div v-else-if="!visibleOrders.length && orders.length && (stageFilter || statusFilter || search)" class="ord-empty">
          <h3>No orders match these filters</h3>
          <button type="button" class="ghost-btn" @click="clearFilters">Clear filters</button>
        </div>
        <div v-else-if="!visibleOrders.length" class="ord-empty">
          <h3>{{ tab === 'queue' ? 'Queue is clear' : 'No orders yet' }}</h3>
          <p v-if="tab === 'queue'">Orders waiting for payment confirmation or setup show up here.</p>
          <template v-else>
            <p>Start with what you want to protect: your server, your sites, or both.</p>
            <router-link class="ord-cta-btn" :to="{ name: 'order-new' }">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Create your first order
            </router-link>
          </template>
        </div>
        <div v-else class="ord-table-wrap">
          <table class="ord-table ov-orders">
            <thead>
              <tr>
                <th>Order</th>
                <th v-if="isAdmin">Customer</th>
                <th>Purpose</th>
                <th>Contents</th>
                <th class="num">Total</th>
                <th>Stage</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="order in visibleOrders" :key="order.id" class="is-link" @click="openOrder(order)">
                <td class="ov-c-id">
                  <span class="ord-strong">#{{ order.id }}</span>
                  <span v-if="order.invoiceNo" class="ord-sub">{{ order.invoiceNo }}</span>
                  <span v-else-if="order.status === 'draft'" class="ord-sub">Not submitted</span>
                </td>
                <td v-if="isAdmin" class="ov-c-customer">
                  {{ order.userName || `User #${order.userId}` }}
                  <span v-if="order.userEmail" class="ord-sub">{{ order.userEmail }}</span>
                </td>
                <td class="ov-c-purpose">
                  {{ purposeTitle(order.purpose) }}
                  <span class="ord-sub">{{ periodLabel(order.period) }}</span>
                </td>
                <td class="muted ov-c-contents">{{ orderSummary(order) }}</td>
                <td class="num ov-c-total">{{ formatMoney(order.total, order.currency) }}</td>
                <td class="ov-c-stage">
                  <span class="ord-chip" :class="`tone-${orderStatusMeta(order).tone}`">{{ orderStatusMeta(order).label }}</span>
                  <span v-if="orderStatusMeta(order).hint" class="ord-sub">{{ orderStatusMeta(order).hint }}</span>
                </td>
                <td class="muted ov-c-updated">{{ formatDateTime(order.updatedAt) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <!-- Prices -->
    <section v-else-if="tab === 'prices'" class="dash-panel">
      <div class="dash-panel-head"><h3>Price list</h3></div>
      <p class="ord-muted ov-hint">Prices apply to new quotes. Submitted orders keep the price they were invoiced at.</p>
      <div class="ord-table-wrap">
        <table class="ord-table ov-prices">
          <thead><tr><th>Item</th><th>Code</th><th class="num">Monthly</th><th class="num">Annual</th><th /></tr></thead>
          <tbody>
            <tr v-for="item in catalog" :key="item.code">
              <td class="pr-c-item">
                <span class="ord-strong">{{ item.title }}</span>
                <span class="ord-sub">{{ item.tagline }}{{ item.oneTime ? ' · one-time' : '' }}</span>
              </td>
              <td class="muted pr-c-code">{{ item.code }}</td>
              <td class="num pr-c-monthly" data-label="Monthly"><input v-model.number="item.draftMonthly" type="number" min="0" step="0.01" class="ord-input ord-input--sm ov-price" /></td>
              <td class="num pr-c-annual" data-label="Annual">
                <input v-if="!item.oneTime" v-model.number="item.draftAnnual" type="number" min="0" step="0.01" class="ord-input ord-input--sm ov-price" />
                <span v-else class="ord-muted">—</span>
              </td>
              <td class="num pr-c-save">
                <button type="button" class="secondary-btn" :disabled="!priceDirty(item) || !priceValid(item) || item.saving" @click="savePrice(item)">Save</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Platform edges -->
    <section v-else-if="tab === 'platform'" class="dash-panel">
      <div class="dash-panel-head"><h3>Platform edges</h3></div>
      <p class="ord-muted ov-hint">
        Platform edges are Dorian-owned and serve “platform edge” sites for customers. Customers never see them in their edge list.
      </p>
      <div class="ord-table-wrap">
        <table class="ord-table ov-platform">
          <thead><tr><th>Edge</th><th>IP</th><th>Ownership</th></tr></thead>
          <tbody>
            <tr v-for="server in serverKinds" :key="server.id">
              <td class="ord-strong">{{ server.name }}</td>
              <td class="muted">{{ server.ip }}</td>
              <td>
                <div class="ord-segment">
                  <button type="button" :class="{ active: server.kind !== 'platform' }" :disabled="server.saving" @click="setKind(server, 'customer')">Customer</button>
                  <button type="button" :class="{ active: server.kind === 'platform' }" :disabled="server.saving" @click="setKind(server, 'platform')">Platform</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import { useAuth } from '@/stores/auth'
import { fetchOrderCatalog, fetchOrders, fetchServerKinds, setServerKind, updateCatalogPrice } from '@/api/orders'
import { notifyError, notifySuccess } from '@/utils/notify'
import {
  ORDER_STAGES,
  ORDER_STATUS,
  formatDateTime,
  formatMoney,
  orderStatusMeta,
  orderSummary,
  periodLabel,
  purposeTitle,
} from '@/utils/orders'

const route = useRoute()
const router = useRouter()
const auth = useAuth()
const isAdmin = computed(() => String(auth.state.user?.role || '').toLowerCase() === 'admin')

const tabs = [
  { id: 'queue', label: 'Operator queue' },
  { id: 'orders', label: 'All orders' },
  { id: 'prices', label: 'Prices' },
  { id: 'platform', label: 'Platform edges' },
]
const QUEUE_STATUSES = ['awaiting_payment', 'awaiting_setup', 'provisioning']

const tab = ref('orders')
const orders = ref([])
const loading = ref(false)
const loadError = ref('')
const statusFilter = ref('')
const stageFilter = ref('')
const search = ref('')
const catalog = ref([])
const serverKinds = ref([])

const setTab = (id) => {
  tab.value = id
  statusFilter.value = ''
  if (id === 'queue') stageFilter.value = ''
  router.replace({ query: { ...route.query, tab: id } })
}

const toggleStage = (id) => {
  if (tab.value === 'queue') setTab('orders')
  stageFilter.value = stageFilter.value === id ? '' : id
  statusFilter.value = ''
}

const clearFilters = () => {
  stageFilter.value = ''
  statusFilter.value = ''
  search.value = ''
}

const statusOptions = computed(() => {
  if (tab.value === 'queue') return Object.fromEntries(QUEUE_STATUSES.map((s) => [s, ORDER_STATUS[s]]))
  if (stageFilter.value) {
    const stage = ORDER_STAGES.find((s) => s.id === stageFilter.value)
    return Object.fromEntries((stage?.statuses || []).map((s) => [s, ORDER_STATUS[s]]))
  }
  return ORDER_STATUS
})

const counts = computed(() => {
  const out = { draft: 0, awaiting_payment: 0, awaiting_setup: 0, provisioning: 0, active: 0, cancelled: 0 }
  for (const o of orders.value) out[o.status] = (out[o.status] || 0) + 1
  return out
})

const stageCards = computed(() => [
  { id: 'draft', label: 'Drafts', count: counts.value.draft, hint: 'Not submitted', toneClass: '' },
  {
    id: 'progress',
    label: 'In progress',
    count: counts.value.awaiting_payment + counts.value.awaiting_setup + counts.value.provisioning,
    hint: 'Payment or setup',
    toneClass: 'dash-kpi--warn',
  },
  { id: 'done', label: 'Completed', count: counts.value.active, hint: 'Licenses live', toneClass: 'dash-kpi--ok' },
  { id: 'cancelled', label: 'Cancelled', count: counts.value.cancelled, hint: 'Stopped', toneClass: '' },
])

const queue = computed(() => orders.value.filter((o) => QUEUE_STATUSES.includes(o.status)))

const matchesSearch = (order, needle) => {
  if (!needle) return true
  const haystack = [
    `#${order.id}`,
    order.invoiceNo,
    order.userName,
    order.userEmail,
    ...(order.details?.edges || []).flatMap((e) => [e.name, e.ip]),
    ...(order.details?.sites || []).map((s) => s.domain),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(needle)
}

const matchesStage = (order) => {
  if (!stageFilter.value) return true
  const stage = ORDER_STAGES.find((s) => s.id === stageFilter.value)
  return stage?.statuses.includes(order.status)
}

const visibleOrders = computed(() => {
  const base = tab.value === 'queue' ? queue.value : orders.value
  const needle = search.value.toLowerCase()
  return base.filter(
    (o) =>
      matchesStage(o) &&
      (!statusFilter.value || o.status === statusFilter.value) &&
      matchesSearch(o, needle),
  )
})

const load = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const data = await fetchOrders()
    orders.value = Array.isArray(data) ? data : []
  } catch (e) {
    loadError.value = e?.message || 'Could not load orders.'
  } finally {
    loading.value = false
  }
}

const loadCatalog = async () => {
  try {
    const data = await fetchOrderCatalog()
    catalog.value = (Array.isArray(data) ? data : []).map((item) => ({
      ...item,
      draftMonthly: item.monthlyPrice,
      draftAnnual: item.annualPrice,
      saving: false,
    }))
  } catch (e) {
    notifyError('Could not load prices', e?.message || '')
  }
}

const priceDirty = (item) =>
  Number(item.draftMonthly) !== item.monthlyPrice || (!item.oneTime && Number(item.draftAnnual) !== item.annualPrice)

const validPrice = (value) => value !== '' && value != null && Number.isFinite(Number(value)) && Number(value) >= 0

const priceValid = (item) => validPrice(item.draftMonthly) && (item.oneTime || validPrice(item.draftAnnual))

const savePrice = async (item) => {
  if (!priceValid(item)) {
    notifyError('Could not update price', 'Enter a price of 0 or more.')
    return
  }
  item.saving = true
  try {
    const annual = item.oneTime ? Number(item.draftMonthly) : Number(item.draftAnnual)
    await updateCatalogPrice(item.code, Number(item.draftMonthly), annual)
    item.monthlyPrice = Number(item.draftMonthly)
    item.annualPrice = annual
    notifySuccess('Price updated', item.title)
  } catch (e) {
    notifyError('Could not update price', e?.message || '')
  } finally {
    item.saving = false
  }
}

const loadServerKinds = async () => {
  try {
    const data = await fetchServerKinds()
    serverKinds.value = (Array.isArray(data) ? data : []).map((s) => ({ ...s, saving: false }))
  } catch (e) {
    notifyError('Could not load edges', e?.message || '')
  }
}

const setKind = async (server, kind) => {
  if (server.kind === kind) return
  server.saving = true
  try {
    await setServerKind(server.id, kind)
    server.kind = kind
    notifySuccess('Edge updated', `${server.name} is now a ${kind} edge.`)
  } catch (e) {
    notifyError('Could not update edge', e?.message || '')
  } finally {
    server.saving = false
  }
}

const openOrder = (order) => {
  router.push({ name: 'order-detail', params: { id: order.id } })
}

watch(tab, (value) => {
  if (value === 'prices' && !catalog.value.length) loadCatalog()
  if (value === 'platform' && !serverKinds.value.length) loadServerKinds()
})

onMounted(async () => {
  const requested = String(route.query.tab || '')
  if (isAdmin.value) {
    tab.value = tabs.some((t) => t.id === requested) ? requested : 'queue'
  }
  await load()
})
</script>

<style scoped>
.dash-topbar__right a.primary-btn {
  text-decoration: none;
}

.ov-stages .dash-kpi {
  cursor: pointer;
  text-align: left;
  font: inherit;
  color: inherit;
  transition: border-color 0.12s ease, background 0.12s ease, box-shadow 0.12s ease;
}

.ov-stages .dash-kpi.is-active {
  border-color: color-mix(in srgb, var(--app-accent, #3fbd85) 55%, var(--app-border));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--app-accent, #3fbd85) 35%, transparent);
  background: color-mix(in srgb, var(--app-accent, #3fbd85) 8%, var(--app-surface));
}

.ov-stages .dash-kpi--muted .dash-kpi__value {
  color: var(--app-text-muted);
}

.ov-search {
  flex: 1 1 260px;
}

.ov-refresh {
  margin-left: auto;
}

.ov-hint {
  margin: -4px 0 0;
  font-size: 12.5px;
}

.ov-price {
  width: 110px;
  text-align: right;
}

.ord-empty a.primary-btn,
.ord-empty a.ord-cta-btn {
  text-decoration: none;
  margin-top: 6px;
}

/* Phones: order rows become cards instead of a table that scrolls sideways. */
@media (max-width: 640px) {
  .ov-orders,
  .ov-orders tbody {
    display: block;
    min-width: 0 !important;
  }

  .ov-orders thead {
    display: none;
  }

  .ov-orders tbody tr {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "id stage"
      "purpose total"
      "contents contents"
      "customer updated";
    gap: 4px 12px;
    padding: 12px 4px;
    border-bottom: 0.5px solid var(--app-border);
  }

  .ov-orders td {
    display: block;
    padding: 0 !important;
    border: none !important;
    background: transparent !important;
    min-width: 0;
  }

  [data-theme] .ov-orders tbody tr:hover td {
    background: transparent !important;
  }

  [data-theme] .ov-orders tbody tr.is-link:hover {
    background: var(--app-surface-muted);
  }

  .ov-orders .ov-c-id { grid-area: id; }
  .ov-orders .ov-c-stage { grid-area: stage; justify-self: end; text-align: right; }
  .ov-orders .ov-c-purpose { grid-area: purpose; font-size: 12.5px; }
  .ov-orders .ov-c-total { grid-area: total; justify-self: end; font-weight: 600; }
  .ov-orders .ov-c-contents { grid-area: contents; font-size: 12px; }
  .ov-orders .ov-c-customer { grid-area: customer; font-size: 12px; }
  .ov-orders .ov-c-updated { grid-area: updated; justify-self: end; font-size: 11.5px; }
}

/* Phones: prices and platform edges become cards with full-width controls. */
@media (max-width: 640px) {
  .ov-prices,
  .ov-prices tbody,
  .ov-platform,
  .ov-platform tbody {
    display: block;
    min-width: 0;
  }

  .ov-prices thead,
  .ov-platform thead {
    display: none;
  }

  .ov-prices tr,
  .ov-platform tr {
    display: grid;
    gap: 8px 10px;
    align-items: center;
    padding: 12px 2px;
    border-bottom: 0.5px solid var(--app-border);
  }

  .ov-prices tr:last-child,
  .ov-platform tr:last-child {
    border-bottom: 0;
  }

  .ov-prices td,
  .ov-platform td {
    display: block;
    padding: 0 !important;
    border: 0 !important;
    background: transparent !important;
    min-width: 0;
    text-align: left !important;
  }

  .ov-prices tr {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 72px;
    grid-template-areas:
      "item item item"
      "code code code"
      "monthly annual save";
    align-items: end;
    row-gap: 4px;
  }

  .pr-c-item { grid-area: item; }
  .pr-c-code { grid-area: code; font-size: 11px; margin-bottom: 4px; }
  .pr-c-save .secondary-btn { width: 100%; }
  .pr-c-monthly { grid-area: monthly; }
  .pr-c-annual { grid-area: annual; }
  .pr-c-save { grid-area: save; }

  .pr-c-monthly::before,
  .pr-c-annual::before {
    content: attr(data-label);
    display: block;
    margin-bottom: 4px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--app-text-muted);
  }

  .pr-c-monthly .ov-price,
  .pr-c-annual .ov-price {
    width: 100%;
  }

  .ov-platform tr {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "edge own"
      "ip own";
  }

  .ov-platform td:nth-child(1) { grid-area: edge; }
  .ov-platform td:nth-child(2) { grid-area: ip; font-size: 12px; }
  .ov-platform td:nth-child(3) { grid-area: own; }
}
</style>
