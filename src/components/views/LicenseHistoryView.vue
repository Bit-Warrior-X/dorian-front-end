<template>
  <div class="dashboard-view ord-view license-history">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <p class="ord-kicker">
          <router-link :to="{ name: 'server-license' }" class="lh-back">← Services</router-link>
        </p>
        <h1 class="lh-title">
          <template v-if="license">{{ targetLabel }}</template>
          <template v-else>Service #{{ licenseId }}</template>
          <span v-if="license" class="ord-chip" :class="`tone-${statusMeta.tone}`">{{ statusMeta.label }}</span>
        </h1>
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
          <router-link class="secondary-btn" :to="targetRoute">Open {{ isSiteScope(license.scope) ? 'site' : 'edge' }}</router-link>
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
          >Cancel service…</button>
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
              <h3>Billing history <span class="dash-count-tag">{{ timeline.length }}</span></h3>
            </div>
            <p class="lh-intro">
              One timeline for this service: orders, renewals, payments, and cancel/resume events.
            </p>
            <p v-if="!timeline.length" class="ord-muted">No billing activity recorded for this {{ isSiteScope(license.scope) ? 'site' : 'edge' }} yet.</p>
            <ol v-else class="lh-timeline">
              <li v-for="entry in timeline" :key="entry.id" :class="`is-${entry.eventType}`">
                <span class="lh-timeline__dot" aria-hidden="true" />
                <div class="lh-timeline__body">
                  <div class="lh-timeline__top">
                    <strong>{{ entry.title }}</strong>
                    <span v-if="entry.amount != null" class="lh-amount">
                      {{ formatMoney(entry.amount, entry.currency || summary.currency) }}
                    </span>
                  </div>
                  <p v-if="entry.body">{{ entry.body }}</p>
                  <span class="ord-sub">
                    {{ formatDateTime(entry.at) }}
                    <template v-if="entry.orderId">
                      ·
                      <router-link :to="{ name: 'order-detail', params: { id: entry.orderId } }">
                        Order #{{ entry.orderId }}
                        <template v-if="entry.order?.invoiceNo"> · {{ entry.order.invoiceNo }}</template>
                      </router-link>
                    </template>
                    · {{ eventTypeLabel(entry.eventType) }}
                    <template v-if="entry.order?.status">
                      ·
                      <span class="ord-chip lh-mini-chip" :class="`tone-${orderStatusTone(entry.order.status)}`">
                        {{ ORDER_STATUS[entry.order.status]?.label || entry.order.status.replace(/_/g, ' ') }}
                      </span>
                    </template>
                  </span>
                </div>
              </li>
            </ol>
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
              <dt>First active</dt>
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
            <div class="dash-panel-head"><h3>Service</h3></div>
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

    <div v-modal="() => (cancelOpen = false)" v-if="cancelOpen" class="ord-dialog-backdrop" @click.self="cancelOpen = false">
      <div class="ord-dialog" role="dialog" aria-modal="true">
        <h3>Cancel service for {{ targetLabel }}?</h3>
        <p>
          It stays active until <strong>{{ formatDate(license.currentPeriodEnd) }}</strong> and will not renew.
          After that, protection keeps its last configuration but changes are locked. There are no refunds;
          you can undo this any time before the end date.
        </p>
        <p v-if="license.renewalOrderId" class="ord-note ord-note--warn">
          Unpaid renewal order #{{ license.renewalOrderId }} will be re-issued without this service.
        </p>
        <label v-if="isAdmin" class="ord-check">
          <input v-model="cancelImmediate" type="checkbox" />
          End it now instead (operator)
        </label>
        <div class="ord-actions ord-actions--end">
          <button type="button" class="ghost-btn" @click="cancelOpen = false">Back</button>
          <button type="button" class="danger-btn" :disabled="busy" @click="doCancel">
            {{ cancelImmediate ? 'End service now' : 'Cancel at period end' }}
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
  isSiteScope,
  licenseTargetRoute,
} from '@/utils/orders'

const EVENT_TYPE_LABEL = {
  activated: 'Activated',
  renewed: 'Renewed',
  reactivated: 'Re-ordered',
  cancel_scheduled: 'Cancel scheduled',
  cancelled: 'Cancelled',
  order_cancelled: 'Order cancelled',
  order_completed: 'Order completed',
  order_open: 'Awaiting payment',
  order_progress: 'In progress',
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
const timeline = ref([])
const loading = ref(true)
const loadError = ref('')
const busy = ref(false)
const cancelOpen = ref(false)
const cancelImmediate = ref(false)

const statusMeta = computed(() => LICENSE_STATUS[license.value?.status] || { label: license.value?.status || '', tone: 'muted' })
const targetLabel = computed(() =>
  license.value?.targetName || `${isSiteScope(license.value?.scope) ? 'Site' : 'Edge'} #${license.value?.targetId || licenseId.value}`,
)
const scopeLabel = computed(() => {
  if (license.value?.scope === 'shield') return 'Site add-on'
  return license.value?.scope === 'site' ? 'Site service' : 'Edge service'
})
const targetRoute = computed(() => licenseTargetRoute(license.value))
const reorderRoute = computed(() => {
  const l = license.value
  if (!l) return { name: 'order-new' }
  const query = {}
  if (isAdmin.value && l.userId !== auth.state.user?.id) query.customer = String(l.userId)
  if (l.scope === 'shield') {
    query.addon = '1'
    query.shield = String(l.targetId)
    return { name: 'order-new', query }
  }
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
  if (l.status === 'cancelled') return 'Service cancelled'
  if (l.status === 'expired') return 'Service expired'
  if (l.status === 'past_due') return 'Payment past due'
  if (l.cancelAtPeriodEnd) return 'Scheduled to end'
  if (l.renewalOrderId) return 'Renewal awaiting payment'
  return 'Service in good standing'
})

const actionHint = computed(() => {
  const l = license.value
  if (!l) return ''
  if (l.status === 'cancelled') {
    return `Ended ${formatDate(l.currentPeriodEnd)}. Re-order to restore protection on this ${isSiteScope(l.scope) ? 'site' : 'edge'}.`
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

const load = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const data = await fetchLicenseHistory(licenseId.value)
    license.value = data?.license || null
    summary.value = data?.summary || {}
    const feed = Array.isArray(data?.timeline) ? data.timeline : []
    if (feed.length) {
      timeline.value = feed
    } else {
      // Older API fallback: stitch events + orders client-side.
      const events = Array.isArray(data?.events) ? data.events : []
      const orders = Array.isArray(data?.orders) ? data.orders : []
      const covered = new Set(events.map((e) => e.orderId).filter(Boolean))
      timeline.value = [
        ...events.map((event) => ({
          id: `event-${event.id}`,
          source: 'lifecycle',
          eventType: event.eventType,
          title: event.title,
          body: event.body,
          orderId: event.orderId,
          order: orders.find((o) => o.id === event.orderId) || null,
          amount: null,
          currency: summary.value.currency,
          at: event.eventAt,
        })),
        ...orders.filter((o) => !covered.has(o.id)).map((order) => ({
          id: `order-${order.id}`,
          source: 'order',
          eventType: order.kind === 'renewal' ? 'renewed' : 'order_completed',
          title: `Order #${order.id}`,
          body: order.summary,
          orderId: order.id,
          order,
          amount: order.total,
          currency: order.currency,
          at: order.activatedAt || order.paidAt || order.submittedAt || order.createdAt,
        })),
      ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
    }
    if (!license.value) loadError.value = 'Service not found.'
  } catch (e) {
    license.value = null
    loadError.value = e?.message || 'Could not load service history.'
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
    notifySuccess('Service will renew', targetLabel.value)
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
      cancelImmediate.value ? 'Service ended' : 'Cancellation scheduled',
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

.lh-intro {
  margin: 0 0 12px;
  font-size: 12.5px;
  color: var(--app-text-muted);
  line-height: 1.4;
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
  padding-bottom: 16px;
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
.lh-timeline li.is-resumed .lh-timeline__dot,
.lh-timeline li.is-order_completed .lh-timeline__dot {
  background: var(--dorian-viper-400, var(--app-accent));
  border-color: transparent;
}

.lh-timeline li.is-cancel_scheduled .lh-timeline__dot,
.lh-timeline li.is-past_due .lh-timeline__dot,
.lh-timeline li.is-order_open .lh-timeline__dot,
.lh-timeline li.is-order_progress .lh-timeline__dot {
  background: var(--dorian-warn, #e0a83f);
  border-color: transparent;
}

.lh-timeline__body {
  min-width: 0;
  flex: 1;
}

.lh-timeline__top {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
}

.lh-timeline strong {
  display: block;
  color: var(--app-heading);
  font-size: 13px;
}

.lh-amount {
  flex: none;
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  color: var(--app-heading);
  font-size: 12.5px;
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

.lh-mini-chip {
  display: inline-flex;
  vertical-align: middle;
  font-size: 10.5px;
  padding: 1px 6px;
}

.mono {
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 12px;
}

@media (max-width: 1280px) {
  .lh-layout {
    grid-template-columns: 1fr;
  }
}
</style>
