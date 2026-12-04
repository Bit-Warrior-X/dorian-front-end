<template>
  <div class="dashboard-view ord-view license-history">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <p class="ord-kicker">
          <router-link :to="{ name: 'server-license' }" class="lh-back">← Licensing</router-link>
        </p>
        <h2 class="lh-title">
          <template v-if="license">{{ targetLabel }}</template>
          <template v-else>License #{{ licenseId }}</template>
          <span v-if="license" class="ord-chip" :class="`tone-${statusMeta.tone}`">{{ statusMeta.label }}</span>
        </h2>
        <p v-if="license">
          {{ scopeLabel }} · {{ LICENSE_KIND_LABEL[license.kind] || license.kind }}
          · {{ periodLabel(license.period) }} billing
          <template v-if="isAdmin"> · {{ license.userName || `User #${license.userId}` }}</template>
        </p>
      </div>
      <div class="dash-topbar__right">
        <AppTopbarActions />
      </div>
    </header>

    <div v-if="loading && !license" class="dash-panel ord-empty"><span class="dash-spinner" /></div>
    <div v-else-if="loadError" class="ord-error">{{ loadError }}</div>

    <template v-else-if="license">
      <div class="lh-actionbar dash-panel">
        <div class="lh-actionbar__msg">
          <strong>{{ actionTitle }}</strong>
          <span>{{ actionHint }}</span>
        </div>
        <div class="ord-actions ord-actions--end">
          <router-link class="secondary-btn" :to="targetRoute">Open {{ license.scope === 'site' ? 'site' : 'edge' }}</router-link>
          <router-link
            v-if="license.orderId"
            class="ghost-btn"
            :to="{ name: 'order-detail', params: { id: license.orderId } }"
          >Latest order</router-link>
          <button
            v-if="canResume"
            type="button"
            class="secondary-btn"
            :disabled="busy"
            @click="doResume"
          >Keep renewing</button>
          <button
            v-if="canCancel"
            type="button"
            class="ghost-btn"
            @click="cancelOpen = true"
          >Cancel license…</button>
          <button
            v-if="canRenew"
            type="button"
            class="primary-btn"
            :disabled="busy"
            @click="doRenew"
          >Renew</button>
          <router-link
            v-else-if="license.renewalOrderId"
            class="primary-btn"
            :to="{ name: 'order-detail', params: { id: license.renewalOrderId } }"
          >Pay renewal</router-link>
          <router-link
            v-else-if="license.status === 'cancelled'"
            class="primary-btn"
            :to="reorderRoute"
          >Re-order protection</router-link>
        </div>
      </div>

      <div class="lh-layout">
        <div class="lh-main">
          <section class="dash-panel">
            <div class="dash-panel-head">
              <h3>Activity <span class="dash-count-tag">{{ events.length }}</span></h3>
            </div>
            <p v-if="!events.length" class="ord-muted">No activate, renew, or cancel events recorded for this {{ license.scope === 'site' ? 'site' : 'edge' }} yet.</p>
            <ol v-else class="lh-timeline">
              <li v-for="event in events" :key="event.id" :class="`is-${event.eventType}`">
                <span class="lh-timeline__dot" aria-hidden="true" />
                <div>
                  <strong>{{ event.title }}</strong>
                  <p v-if="event.body">{{ event.body }}</p>
                  <span class="ord-sub">
                    {{ formatDateTime(event.eventAt) }}
                    <template v-if="event.orderId">
                      ·
                      <router-link :to="{ name: 'order-detail', params: { id: event.orderId } }">
                        Order #{{ event.orderId }}
                      </router-link>
                    </template>
                    · {{ eventTypeLabel(event.eventType) }}
                  </span>
                </div>
              </li>
            </ol>
          </section>

          <section class="dash-panel">
            <div class="dash-panel-head">
              <h3>Related orders <span class="dash-count-tag">{{ orders.length }}</span></h3>
            </div>
            <p v-if="!orders.length" class="ord-muted">No orders reference this {{ license.scope === 'site' ? 'site' : 'edge' }}.</p>
            <div v-else class="ord-table-wrap">
              <table class="ord-table">
                <thead>
                  <tr>
                    <th>Order</th>
                    <th>Status</th>
                    <th>Summary</th>
                    <th>Period</th>
                    <th class="num">Total</th>
                    <th>Dates</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="order in orders" :key="order.id">
                    <td>
                      <router-link
                        class="ord-strong lh-link"
                        :to="{ name: 'order-detail', params: { id: order.id } }"
                      >#{{ order.id }}</router-link>
                      <span v-if="order.invoiceNo" class="ord-sub mono">{{ order.invoiceNo }}</span>
                      <span class="ord-sub">{{ order.kind || 'new' }}</span>
                    </td>
                    <td>
                      <span class="ord-chip" :class="`tone-${orderStatusTone(order.status)}`">
                        {{ ORDER_STATUS[order.status]?.label || order.status.replace(/_/g, ' ') }}
                      </span>
                    </td>
                    <td>
                      <span>{{ order.summary || purposeTitle(order.purpose) }}</span>
                      <span v-if="orderAssets(order)" class="ord-sub">{{ orderAssets(order) }}</span>
                    </td>
                    <td>{{ periodLabel(order.period) }}</td>
                    <td class="num">{{ formatMoney(order.total, order.currency) }}</td>
                    <td>
                      <span>{{ formatDate(order.createdAt) }}</span>
                      <span v-if="order.activatedAt" class="ord-sub">Completed {{ formatDate(order.activatedAt) }}</span>
                      <span v-else-if="order.cancelledAt" class="ord-sub">Cancelled {{ formatDate(order.cancelledAt) }}</span>
                      <span v-else-if="order.paidAt" class="ord-sub">Paid {{ formatDate(order.paidAt) }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside class="lh-side">
          <section class="dash-panel">
            <div class="dash-panel-head"><h3>Summary</h3></div>
            <dl class="ord-dl">
              <dt>Orders</dt>
              <dd>{{ summary.orderCount || 0 }} <span class="ord-sub">{{ summary.completedOrders || 0 }} completed</span></dd>
              <dt>Spent</dt>
              <dd>{{ formatMoney(summary.totalSpent || 0, summary.currency) }}</dd>
              <dt>Renewals</dt>
              <dd>{{ summary.renewalOrders || 0 }}</dd>
              <dt>Cancellations</dt>
              <dd>{{ summary.cancelEvents || 0 }} <span class="ord-sub">{{ summary.reactivations || 0 }} re-activated</span></dd>
              <dt>First licensed</dt>
              <dd>{{ summary.firstLicensedAt ? formatDate(summary.firstLicensedAt) : '—' }}</dd>
              <dt>Last change</dt>
              <dd>
                <template v-if="summary.lastEventAt">
                  {{ formatDate(summary.lastEventAt) }}
                  <span class="ord-sub">{{ eventTypeLabel(summary.lastEventType) }}</span>
                </template>
                <span v-else>—</span>
              </dd>
            </dl>
          </section>

          <section class="dash-panel">
            <div class="dash-panel-head"><h3>License</h3></div>
            <dl class="ord-dl">
              <dt>ID</dt>
              <dd class="mono">#{{ license.id }}</dd>
              <dt>Protected</dt>
              <dd>
                <router-link :to="targetRoute" class="lh-link">{{ targetLabel }}</router-link>
                <span class="ord-sub">{{ scopeLabel }} #{{ license.targetId }}</span>
              </dd>
              <dt>Plan</dt>
              <dd>{{ LICENSE_KIND_LABEL[license.kind] || license.kind }}</dd>
              <dt>Status</dt>
              <dd>
                {{ statusMeta.label }}
                <span v-if="license.cancelAtPeriodEnd && license.status !== 'cancelled'" class="ord-sub">Won't renew</span>
              </dd>
              <dt>Period ends</dt>
              <dd>
                {{ formatDate(license.currentPeriodEnd) }}
                <span class="ord-sub">{{ relDays(license.currentPeriodEnd) }}</span>
              </dd>
              <dt>Billing</dt>
              <dd>{{ periodLabel(license.period) }}</dd>
              <dt>Created</dt>
              <dd>{{ formatDate(license.createdAt) || '—' }}</dd>
              <template v-if="isAdmin">
                <dt>Customer</dt>
                <dd>{{ license.userName || `User #${license.userId}` }}<span class="ord-sub">User #{{ license.userId }}</span></dd>
              </template>
              <template v-if="license.orderId">
                <dt>Latest order</dt>
                <dd>
                  <router-link :to="{ name: 'order-detail', params: { id: license.orderId } }">
                    Order #{{ license.orderId }}
                  </router-link>
                </dd>
              </template>
              <template v-if="license.renewalOrderId">
                <dt>Open renewal</dt>
                <dd>
                  <router-link :to="{ name: 'order-detail', params: { id: license.renewalOrderId } }">
                    Order #{{ license.renewalOrderId }}
                  </router-link>
                </dd>
              </template>
            </dl>
          </section>
        </aside>
      </div>
    </template>

    <div v-if="cancelOpen" class="ord-dialog-backdrop" @click.self="cancelOpen = false">
      <div class="ord-dialog" role="dialog" aria-modal="true">
        <h3>Cancel license for {{ targetLabel }}?</h3>
        <p>
          It stays active until <strong>{{ formatDate(license.currentPeriodEnd) }}</strong> and will not renew.
          After that, protection keeps its last configuration but changes are locked. There are no refunds;
          you can undo this any time before the end date.
        </p>
        <p v-if="license.renewalOrderId" class="ord-note ord-note--warn">
          Unpaid renewal order #{{ license.renewalOrderId }} will be re-issued without this license.
        </p>
        <label v-if="isAdmin" class="ord-check">
          <input v-model="cancelImmediate" type="checkbox" />
          End it now instead (operator)
        </label>
        <div class="ord-actions ord-actions--end">
          <button type="button" class="ghost-btn" @click="cancelOpen = false">Back</button>
          <button type="button" class="danger-btn" :disabled="busy" @click="doCancel">
            {{ cancelImmediate ? 'End license now' : 'Cancel at period end' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import { useAuth } from '@/stores/auth'
import {
  cancelLicense,
  fetchLicenseHistory,
  renewLicenses,
  resumeLicense,
} from '@/api/orders'
import { notifyError, notifySuccess } from '@/utils/notify'
import {
  LICENSE_KIND_LABEL,
  LICENSE_STATUS,
  ORDER_STATUS,
  daysUntil,
  formatDate,
  formatDateTime,
  formatMoney,
  periodLabel,
  purposeTitle,
} from '@/utils/orders'

const EVENT_TYPE_LABEL = {
  activated: 'Activated',
  renewed: 'Renewed',
  reactivated: 'Re-ordered',
  cancel_scheduled: 'Cancel scheduled',
  cancelled: 'Cancelled',
  order_cancelled: 'Order cancelled',
  past_due: 'Past due',
  resumed: 'Resumed',
  expired: 'Expired',
}

const route = useRoute()
const router = useRouter()
const auth = useAuth()
const isAdmin = computed(() => String(auth.state.user?.role || '').toLowerCase() === 'admin')

const licenseId = computed(() => Number(route.params.id))
const license = ref(null)
const summary = ref({})
const events = ref([])
const orders = ref([])
const loading = ref(true)
const loadError = ref('')
const busy = ref(false)
const cancelOpen = ref(false)
const cancelImmediate = ref(false)

const statusMeta = computed(() => LICENSE_STATUS[license.value?.status] || { label: license.value?.status || '', tone: 'muted' })
const targetLabel = computed(() =>
  license.value?.targetName || `${license.value?.scope === 'site' ? 'Site' : 'Edge'} #${license.value?.targetId || licenseId.value}`,
)
const scopeLabel = computed(() => (license.value?.scope === 'site' ? 'Site license' : 'Edge license'))
const targetRoute = computed(() =>
  license.value?.scope === 'site'
    ? { name: 'site-settings', query: { siteId: String(license.value.targetId) } }
    : { name: 'server-settings', query: { server: String(license.value.targetId) } },
)
const reorderRoute = computed(() => {
  const l = license.value
  if (!l) return { name: 'order-new' }
  const query = {}
  if (isAdmin.value && l.userId !== auth.state.user?.id) query.customer = String(l.userId)
  if (l.scope === 'site') query.purpose = l.kind === 'SITE_OWN' ? 'site_own' : 'site_platform'
  else if (l.kind === 'L4') query.purpose = 'edge'
  else if (l.kind === 'L7') query.purpose = 'site_own'
  else query.purpose = 'edge_site'
  return { name: 'order-new', query }
})

const canRenew = computed(() => license.value && !license.value.renewalOrderId && license.value.status !== 'cancelled')
const canCancel = computed(() => license.value && license.value.status !== 'cancelled' && !license.value.cancelAtPeriodEnd)
const canResume = computed(() => license.value && license.value.cancelAtPeriodEnd && license.value.status !== 'cancelled')

const actionTitle = computed(() => {
  const l = license.value
  if (!l) return ''
  if (l.status === 'cancelled') return 'License cancelled'
  if (l.status === 'expired') return 'License expired'
  if (l.status === 'past_due') return 'Payment past due'
  if (l.cancelAtPeriodEnd) return 'Scheduled to end'
  if (l.renewalOrderId) return 'Renewal awaiting payment'
  return 'License in good standing'
})

const actionHint = computed(() => {
  const l = license.value
  if (!l) return ''
  if (l.status === 'cancelled') {
    return `Ended ${formatDate(l.currentPeriodEnd)}. Re-order to restore protection on this ${l.scope === 'site' ? 'site' : 'edge'}.`
  }
  if (l.status === 'expired') return `Period ended ${formatDate(l.currentPeriodEnd)}. Renew or re-order to continue.`
  if (l.cancelAtPeriodEnd) return `Active until ${formatDate(l.currentPeriodEnd)}. It will not renew unless you keep renewing.`
  if (l.renewalOrderId) return `Renewal order #${l.renewalOrderId} is waiting for payment.`
  return `Current period ends ${formatDate(l.currentPeriodEnd)} (${relDays(l.currentPeriodEnd)}).`
})

const eventTypeLabel = (type) => EVENT_TYPE_LABEL[type] || String(type || '').replace(/_/g, ' ')
const orderStatusTone = (status) => ORDER_STATUS[status]?.tone || 'muted'

const relDays = (value) => {
  const days = daysUntil(value)
  if (days == null) return ''
  if (days > 0) return `in ${days} day${days === 1 ? '' : 's'}`
  if (days === 0) return 'today'
  return `${-days} day${days === -1 ? '' : 's'} ago`
}

const orderAssets = (order) => {
  const parts = []
  if (order.siteDomains?.length) parts.push(`Sites: ${order.siteDomains.join(', ')}`)
  if (order.edgeNames?.length) parts.push(`Edges: ${order.edgeNames.join(', ')}`)
  if (order.platformServerIds?.length) parts.push(`Platform edges #${order.platformServerIds.join(', #')}`)
  return parts.join(' · ')
}

const load = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const data = await fetchLicenseHistory(licenseId.value)
    license.value = data?.license || null
    summary.value = data?.summary || {}
    events.value = Array.isArray(data?.events) ? data.events : []
    orders.value = Array.isArray(data?.orders) ? data.orders : []
    if (!license.value) loadError.value = 'License not found.'
  } catch (e) {
    license.value = null
    loadError.value = e?.message || 'Could not load license history.'
  } finally {
    loading.value = false
  }
}

const doRenew = async () => {
  busy.value = true
  try {
    const order = await renewLicenses([license.value.id], license.value.period)
    notifySuccess('Renewal order created', `Order #${order.id}`)
    await router.push({ name: 'order-detail', params: { id: order.id } })
  } catch (e) {
    notifyError('Could not renew', e?.message || '')
  } finally {
    busy.value = false
  }
}

const doResume = async () => {
  busy.value = true
  try {
    license.value = await resumeLicense(license.value.id)
    notifySuccess('License will renew', targetLabel.value)
    await load()
  } catch (e) {
    notifyError('Could not undo cancellation', e?.message || '')
  } finally {
    busy.value = false
  }
}

const doCancel = async () => {
  busy.value = true
  try {
    license.value = await cancelLicense(license.value.id, cancelImmediate.value)
    notifySuccess(
      cancelImmediate.value ? 'License ended' : 'Cancellation scheduled',
      cancelImmediate.value ? targetLabel.value : `Active until ${formatDate(license.value.currentPeriodEnd)}.`,
    )
    cancelOpen.value = false
    cancelImmediate.value = false
    await load()
  } catch (e) {
    notifyError('Could not cancel', e?.message || '')
  } finally {
    busy.value = false
  }
}

watch(licenseId, () => {
  cancelOpen.value = false
  cancelImmediate.value = false
  load()
})

onMounted(load)
</script>

<style scoped>
.lh-back {
  color: inherit;
  text-decoration: none;
}

.lh-back:hover {
  color: var(--app-heading);
  text-decoration: underline;
}

.lh-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.lh-actionbar {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.lh-actionbar__msg {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.lh-actionbar__msg strong {
  color: var(--app-heading);
  font-size: 14px;
}

.lh-actionbar__msg span {
  font-size: 12.5px;
  color: var(--app-text-muted);
}

.lh-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 14px;
  align-items: start;
}

.lh-main,
.lh-side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.lh-link {
  color: inherit;
  text-decoration: none;
}

.lh-link:hover {
  color: var(--app-heading);
  text-decoration: underline;
}

.lh-timeline {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
}

.lh-timeline li {
  position: relative;
  display: flex;
  gap: 12px;
  padding-bottom: 14px;
  font-size: 12.5px;
  color: var(--app-text);
}

.lh-timeline li:last-child {
  padding-bottom: 0;
}

.lh-timeline li:not(:last-child)::after {
  content: '';
  position: absolute;
  left: 5px;
  top: 14px;
  bottom: 0;
  width: 1px;
  background: var(--app-border-strong);
}

.lh-timeline__dot {
  flex: none;
  width: 11px;
  height: 11px;
  margin-top: 3px;
  border-radius: 50%;
  border: 1.5px solid var(--app-border-strong);
  background: var(--app-surface);
}

.lh-timeline li.is-cancelled .lh-timeline__dot,
.lh-timeline li.is-order_cancelled .lh-timeline__dot,
.lh-timeline li.is-expired .lh-timeline__dot {
  background: var(--dorian-danger, #e15241);
  border-color: transparent;
}

.lh-timeline li.is-activated .lh-timeline__dot,
.lh-timeline li.is-reactivated .lh-timeline__dot,
.lh-timeline li.is-renewed .lh-timeline__dot,
.lh-timeline li.is-resumed .lh-timeline__dot {
  background: var(--dorian-viper-400, var(--app-accent));
  border-color: transparent;
}

.lh-timeline li.is-cancel_scheduled .lh-timeline__dot,
.lh-timeline li.is-past_due .lh-timeline__dot {
  background: var(--dorian-warn, #e0a83f);
  border-color: transparent;
}

.lh-timeline strong {
  display: block;
  color: var(--app-heading);
  font-size: 13px;
}

.lh-timeline p {
  margin: 3px 0 4px;
  line-height: 1.4;
}

.lh-timeline a {
  color: inherit;
}

.lh-timeline a:hover {
  color: var(--app-heading);
}

.mono {
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 12px;
}

.num {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

@media (max-width: 1280px) {
  .lh-layout {
    grid-template-columns: 1fr;
  }
}
</style>
