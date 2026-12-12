<template>
  <div class="dashboard-view acct-view wh-view">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h1>Webhooks</h1>
        <p>Send attacks, edge outages, license and order events to Slack, Discord, Telegram or your own endpoint.</p>
      </div>
      <div class="dash-topbar__right">
        <button
          v-if="hooks.length"
          class="acct-btn acct-btn--primary"
          type="button"
          :disabled="atLimit"
          :title="atLimit ? `Up to ${limit} webhooks` : ''"
          @click="openCreate()"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
          Add webhook
        </button>
        <AppTopbarActions />
      </div>
    </header>

    <div v-if="createdSecret" class="dash-panel wh-secret" role="status">
      <div class="wh-secret__text">
        <strong>Signing secret for “{{ createdSecret.name }}”</strong>
        <p>Copy it now; it is not shown again. Each request carries <code>X-Dorian-Signature: sha256=…</code>, the HMAC-SHA256 of <code>timestamp.body</code> with this secret.</p>
      </div>
      <div class="acct-secret__row">
        <code class="acct-code">{{ createdSecret.secret }}</code>
        <button class="acct-btn" type="button" @click="copySecret">{{ secretCopied ? 'Copied' : 'Copy' }}</button>
        <button class="acct-btn" type="button" @click="createdSecret = null">Done</button>
      </div>
    </div>

    <p v-if="loadError" class="acct-error" role="alert">{{ loadError }}</p>
    <div v-else-if="loading && !hooks.length" class="dash-panel wh-loading">Loading webhooks…</div>

    <section v-else-if="!hooks.length" class="dash-panel wh-empty" aria-label="Add your first webhook">
      <div class="wh-empty__copy">
        <span class="wh-empty__icon" aria-hidden="true">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" /><path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" /><path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8" /></svg>
        </span>
        <h3>Get alerts where your team already is</h3>
        <p>An attack starts, an edge goes quiet, a license falls past due: Dorian posts it to your channel within seconds. Pick where to send it.</p>
      </div>
      <div class="wh-kinds">
        <button v-for="kind in KINDS" :key="kind.id" type="button" class="wh-kind" @click="openCreate(kind.id)">
          <span class="wh-kind__icon" :class="`wh-tone-${kind.id}`" aria-hidden="true" v-html="kind.icon"></span>
          <span class="wh-kind__label">{{ kind.label }}</span>
          <span class="wh-kind__desc">{{ kind.short }}</span>
        </button>
      </div>
      <RouterLink class="wh-doc-link" :to="{ name: 'docs-account', hash: '#webhooks' }">Payload format and signature check →</RouterLink>
    </section>

    <template v-else>
      <div class="wh-grid">
        <article v-for="hook in hooks" :key="hook.id" class="dash-panel wh-card" :class="{ 'wh-card--off': !hook.enabled }">
          <div class="wh-card__head">
            <span class="wh-kind__icon" :class="`wh-tone-${hook.kind}`" aria-hidden="true" v-html="kindMeta(hook.kind).icon"></span>
            <div class="wh-card__title">
              <h3>{{ hook.name }}</h3>
              <p class="num">{{ kindMeta(hook.kind).label }} · {{ hook.endpointHint }}<template v-if="hook.chatId"> · chat {{ hook.chatId }}</template></p>
            </div>
            <label class="wh-switch" :title="hook.enabled ? 'On: events are sent' : 'Off: nothing is sent'">
              <input
                type="checkbox"
                :checked="hook.enabled"
                :disabled="busyId === hook.id"
                :aria-label="`Send events to ${hook.name}`"
                @change="toggleEnabled(hook, $event.target.checked)"
              />
              <span class="wh-switch__track"><span class="wh-switch__knob"></span></span>
            </label>
          </div>

          <ul class="wh-events" aria-label="Events sent">
            <li v-for="ev in EVENTS" :key="ev.id" class="acct-badge" :class="hook.events.includes(ev.id) ? ev.tone : 'wh-badge-off'">
              {{ ev.label }}<span v-if="!hook.events.includes(ev.id)" class="sr-only"> (not sent)</span>
            </li>
          </ul>

          <p class="wh-status" :class="`wh-status--${statusTone(hook)}`">
            <i aria-hidden="true"></i>
            <span>{{ statusText(hook) }}</span>
          </p>

          <div class="wh-card__actions">
            <button class="acct-btn acct-btn--sm" type="button" :disabled="testingId === hook.id" @click="sendTest(hook)">
              {{ testingId === hook.id ? 'Sending…' : 'Send test' }}
            </button>
            <button class="acct-btn acct-btn--sm" type="button" :aria-expanded="openDeliveries === hook.id" @click="toggleDeliveries(hook)">
              {{ openDeliveries === hook.id ? 'Hide deliveries' : 'Deliveries' }}
            </button>
            <button class="acct-btn acct-btn--sm" type="button" @click="openEdit(hook)">Edit</button>
            <button v-if="hook.kind === 'generic'" class="acct-btn acct-btn--sm" type="button" :disabled="busyId === hook.id" @click="askRotate(hook)">New secret</button>
            <button class="acct-btn acct-btn--sm acct-btn--danger wh-card__delete" type="button" :disabled="busyId === hook.id" @click="askDelete(hook)">Delete</button>
          </div>

          <div v-if="openDeliveries === hook.id" class="wh-deliveries">
            <p v-if="deliveriesLoading" class="acct-hint">Loading deliveries…</p>
            <p v-else-if="!deliveries.length" class="acct-hint">Nothing sent yet. Use Send test to check the connection.</p>
            <ul v-else>
              <li v-for="d in deliveries" :key="d.id">
                <span class="acct-badge" :class="deliveryTone(d.status)">{{ deliveryLabel(d.status) }}</span>
                <span class="wh-deliveries__title">
                  {{ d.title || d.eventType }}
                  <small v-if="d.error">{{ d.error }}</small>
                </span>
                <span class="wh-deliveries__meta num">
                  <template v-if="d.httpCode">HTTP {{ d.httpCode }} · </template>{{ formatRelativeTime(d.createdAt) }}<template v-if="d.attempts > 1"> · {{ d.attempts }} tries</template>
                </span>
              </li>
            </ul>
          </div>
        </article>
      </div>
      <p class="acct-hint wh-foot">
        {{ hooks.length }} of {{ limit }} webhooks · each event is sent once per webhook, retried up to 3 times, at most 30 a minute.
        <RouterLink class="wh-doc-link" :to="{ name: 'docs-account', hash: '#webhooks' }">Payload format and signature check →</RouterLink>
      </p>
    </template>

    <Teleport to="body">
      <div v-modal="closeForm" v-if="form.open" class="acct-modal-backdrop" @click.self="closeForm" @keydown.esc="closeForm">
        <form class="acct-modal wh-modal" role="dialog" aria-modal="true" :aria-label="form.id ? 'Edit webhook' : 'Add webhook'" @submit.prevent="saveForm">
          <div class="acct-modal__head">
            <div>
              <h3>{{ form.id ? 'Edit webhook' : 'Add webhook' }}</h3>
              <p>{{ kindMeta(form.kind).help }}</p>
            </div>
            <button class="acct-icon-btn" type="button" aria-label="Close" @click="closeForm">
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
            </button>
          </div>

          <div class="acct-modal__body">
          <div v-if="!form.id" class="wh-kind-pick" role="radiogroup" aria-label="Type">
            <button
              v-for="kind in KINDS"
              :key="kind.id"
              type="button"
              role="radio"
              :aria-checked="form.kind === kind.id"
              :class="{ active: form.kind === kind.id }"
              @click="form.kind = kind.id"
            >
              <span class="wh-kind__icon wh-kind__icon--sm" :class="`wh-tone-${kind.id}`" aria-hidden="true" v-html="kind.icon"></span>
              {{ kind.label }}
            </button>
          </div>

          <div class="acct-field">
            <label for="wh-name">Name</label>
            <input id="wh-name" ref="nameInput" v-model="form.name" class="acct-input" type="text" maxlength="120" :placeholder="kindMeta(form.kind).namePlaceholder" required />
          </div>

          <template v-if="form.kind === 'telegram'">
            <div class="acct-field">
              <label for="wh-bot">Bot token</label>
              <input
                id="wh-bot"
                v-model="form.botToken"
                class="acct-input num"
                type="password"
                autocomplete="off"
                :placeholder="form.id ? 'Leave empty to keep the current token' : '123456789:AA…'"
                :required="!form.id"
              />
            </div>
            <div class="acct-field">
              <label for="wh-chat">Chat ID</label>
              <input id="wh-chat" v-model="form.chatId" class="acct-input num" type="text" placeholder="-1001234567890 or @yourchannel" required />
              <p class="acct-hint">Add the bot to the group or channel first. For a group, send a message there and read the chat id from getUpdates.</p>
            </div>
          </template>
          <div v-else class="acct-field">
            <label for="wh-url">URL</label>
            <input
              id="wh-url"
              v-model="form.url"
              class="acct-input num"
              type="url"
              autocomplete="off"
              :placeholder="form.id ? `Leave empty to keep ${form.endpointHint}` : kindMeta(form.kind).urlPlaceholder"
              :required="!form.id"
            />
          </div>

          <fieldset class="wh-fieldset">
            <legend class="acct-field__label">Send</legend>
            <div class="acct-checks">
              <label v-for="ev in EVENTS" :key="ev.id" class="acct-check">
                <input v-model="form.events" type="checkbox" :value="ev.id" />
                <span>{{ ev.label }}<small>{{ ev.description }}</small></span>
              </label>
            </div>
          </fieldset>

          <label v-if="form.id" class="acct-check">
            <input v-model="form.enabled" type="checkbox" />
            <span>Enabled<small>Turn off to pause this webhook without deleting it.</small></span>
          </label>

          <p v-if="form.error" class="acct-error" role="alert">{{ form.error }}</p>
          </div>

          <div class="acct-form-actions acct-modal__foot">
            <button class="acct-btn" type="button" @click="closeForm">Cancel</button>
            <button class="acct-btn acct-btn--primary" type="submit" :disabled="form.saving || !form.events.length">
              {{ form.saving ? 'Saving…' : form.id ? 'Save' : 'Add webhook' }}
            </button>
          </div>
        </form>
      </div>
    </Teleport>

    <ConfirmDialog
      v-model="confirm.open"
      :title="confirm.title"
      :message="confirm.message"
      :confirm-text="confirm.confirmText"
      :danger="confirm.danger"
      cancel-text="Cancel"
      @confirm="runConfirm"
    />
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import AppTopbarActions from '@/components/AppTopbarActions.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import {
  createWebhook,
  deleteWebhook,
  listWebhookDeliveries,
  listWebhooks,
  rotateWebhookSecret,
  testWebhook,
  updateWebhook,
} from '@/api/webhooks'
import { formatRelativeTime } from '@/utils/auditFormat'
import { notifyError, notifySuccess } from '@/utils/notify'

const TITLE = 'Webhooks'

const KINDS = [
  {
    id: 'slack',
    label: 'Slack',
    short: 'Incoming webhook',
    help: 'Paste a Slack incoming-webhook URL. Mattermost and Rocket.Chat accept the same format.',
    urlPlaceholder: 'https://hooks.slack.com/services/…',
    namePlaceholder: 'e.g. #noc alerts',
    icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5z"/><path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/><path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5z"/><path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14z"/><path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5z"/><path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5z"/><path d="M10 9.5C10 8.67 9.33 8 8.5 8h-5C2.67 8 2 8.67 2 9.5S2.67 11 3.5 11h5c.83 0 1.5-.67 1.5-1.5z"/><path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5z"/></svg>',
  },
  {
    id: 'discord',
    label: 'Discord',
    short: 'Channel webhook',
    help: 'In Discord: Server settings → Integrations → Webhooks → New webhook → Copy webhook URL.',
    urlPlaceholder: 'https://discord.com/api/webhooks/…',
    namePlaceholder: 'e.g. #alerts',
    icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 17c-1.5 1-3 1.5-4.5 1.5C3 14 3.5 9.5 6 6c1.5-.8 3-1.2 4.5-1.4l.5 1.2a14 14 0 0 1 2 0l.5-1.2c1.5.2 3 .6 4.5 1.4 2.5 3.5 3 8 2 12.5-1.5 0-3-.5-4.5-1.5"/><path d="M7.5 15.5c3 1.4 6 1.4 9 0"/><circle cx="9" cy="11.5" r="1"/><circle cx="15" cy="11.5" r="1"/></svg>',
  },
  {
    id: 'telegram',
    label: 'Telegram',
    short: 'Bot message',
    help: 'Create a bot with @BotFather, add it to your group or channel, then enter its token and the chat ID.',
    namePlaceholder: 'e.g. NOC group',
    icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 4.5 2.5 11.8c-.8.3-.8 1.4 0 1.7l4.6 1.6 1.8 5.4c.2.6 1 .8 1.5.3l2.6-2.5 4.7 3.5c.6.4 1.4.1 1.6-.6L22.8 5.8c.2-.9-.6-1.6-1.3-1.3z"/><path d="m7.1 15.1 9.4-6.6-6.9 7.5"/></svg>',
  },
  {
    id: 'generic',
    label: 'JSON',
    short: 'Signed, any HTTPS URL',
    help: 'Dorian POSTs JSON to your HTTPS URL, signed with HMAC-SHA256. Use it for PagerDuty, Opsgenie, n8n, Zapier or your own service.',
    urlPlaceholder: 'https://hooks.example.com/dorian',
    namePlaceholder: 'e.g. Incident pipeline',
    icon: '<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/></svg>',
  },
]

const EVENTS = [
  { id: 'attack', label: 'Attacks', tone: 'tone-danger', description: 'L4 and L7 floods starting and ending on your edges; Proxy Shield attack mode.' },
  { id: 'edge', label: 'Edge health', tone: 'tone-violet', description: 'An edge stops reporting for 5 minutes, and when it is back.' },
  { id: 'license', label: 'Licenses', tone: 'tone-warn', description: 'Past due, expired, ended or set not to renew; current again after payment.' },
  { id: 'order', label: 'Orders', tone: 'tone-info', description: 'Orders paid, set up or cancelled.' },
]

const route = useRoute()
const hooks = ref([])
const limit = ref(10)
const loading = ref(false)
const loadError = ref('')
const busyId = ref(null)
const testingId = ref(null)
const openDeliveries = ref(null)
const deliveries = ref([])
const deliveriesLoading = ref(false)
const createdSecret = ref(null)
const secretCopied = ref(false)
const nameInput = ref(null)

const atLimit = computed(() => hooks.value.length >= limit.value)
const kindMeta = (id) => KINDS.find((k) => k.id === id) || KINDS[3]

const emptyForm = () => ({
  open: false,
  id: null,
  kind: 'slack',
  name: '',
  url: '',
  botToken: '',
  chatId: '',
  endpointHint: '',
  events: ['attack', 'edge', 'license'],
  enabled: true,
  saving: false,
  error: '',
})
const form = reactive(emptyForm())

const confirm = reactive({ open: false, title: '', message: '', confirmText: '', danger: false, action: null })

const load = async () => {
  loading.value = true
  loadError.value = ''
  try {
    const res = await listWebhooks()
    hooks.value = Array.isArray(res?.items) ? res.items : []
    if (res?.limit) limit.value = res.limit
  } catch (error) {
    loadError.value = error?.message || 'Could not load webhooks.'
  } finally {
    loading.value = false
  }
}

const replaceHook = (updated) => {
  const i = hooks.value.findIndex((h) => h.id === updated.id)
  if (i >= 0) hooks.value.splice(i, 1, updated)
}

const openCreate = async (kind = 'slack') => {
  if (atLimit.value) return
  Object.assign(form, emptyForm(), { open: true, kind })
  await nextTick()
  nameInput.value?.focus()
}

const openEdit = async (hook) => {
  Object.assign(form, emptyForm(), {
    open: true,
    id: hook.id,
    kind: hook.kind,
    name: hook.name,
    chatId: hook.chatId || '',
    endpointHint: hook.endpointHint,
    events: [...hook.events],
    enabled: hook.enabled,
  })
  await nextTick()
  nameInput.value?.focus()
}

const closeForm = () => {
  if (!form.saving) Object.assign(form, emptyForm())
}

const saveForm = async () => {
  form.saving = true
  form.error = ''
  const payload = { name: form.name, events: form.events }
  if (form.kind === 'telegram') {
    if (form.botToken.trim()) payload.botToken = form.botToken.trim()
    payload.chatId = form.chatId.trim()
  } else if (form.url.trim()) {
    payload.url = form.url.trim()
  }
  try {
    if (form.id) {
      payload.enabled = form.enabled
      replaceHook(await updateWebhook(form.id, payload))
      notifySuccess(TITLE, 'Webhook saved.')
    } else {
      payload.kind = form.kind
      const created = await createWebhook(payload)
      hooks.value.push(created)
      if (created.signingSecret) {
        createdSecret.value = { name: created.name, secret: created.signingSecret }
        secretCopied.value = false
      }
      notifySuccess(TITLE, 'Webhook added. Send a test to check it.')
    }
    form.saving = false
    closeForm()
  } catch (error) {
    form.error = error?.message || 'Could not save the webhook.'
    form.saving = false
  }
}

const toggleEnabled = async (hook, enabled) => {
  busyId.value = hook.id
  try {
    replaceHook(await updateWebhook(hook.id, { enabled }))
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not change the webhook.')
    await load()
  } finally {
    busyId.value = null
  }
}

const sendTest = async (hook) => {
  testingId.value = hook.id
  try {
    const res = await testWebhook(hook.id)
    if (res?.ok) notifySuccess(TITLE, `Test delivered to ${hook.name}${res.httpCode ? ` (HTTP ${res.httpCode})` : ''}.`)
    else notifyError(TITLE, `Test failed: ${res?.error || 'no answer'}`)
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not send the test.')
  } finally {
    testingId.value = null
    await load()
    if (openDeliveries.value === hook.id) await loadDeliveries(hook.id)
  }
}

const loadDeliveries = async (id) => {
  deliveriesLoading.value = true
  try {
    const res = await listWebhookDeliveries(id)
    deliveries.value = Array.isArray(res?.items) ? res.items : []
  } catch (error) {
    deliveries.value = []
    notifyError(TITLE, error?.message || 'Could not load deliveries.')
  } finally {
    deliveriesLoading.value = false
  }
}

const toggleDeliveries = async (hook) => {
  if (openDeliveries.value === hook.id) {
    openDeliveries.value = null
    return
  }
  openDeliveries.value = hook.id
  deliveries.value = []
  await loadDeliveries(hook.id)
}

const askDelete = (hook) => {
  Object.assign(confirm, {
    open: true,
    title: 'Delete webhook',
    message: `Stop sending events to “${hook.name}” and delete it with its delivery history?`,
    confirmText: 'Delete',
    danger: true,
    action: async () => {
      busyId.value = hook.id
      try {
        await deleteWebhook(hook.id)
        hooks.value = hooks.value.filter((h) => h.id !== hook.id)
        if (openDeliveries.value === hook.id) openDeliveries.value = null
        notifySuccess(TITLE, 'Webhook deleted.')
      } catch (error) {
        notifyError(TITLE, error?.message || 'Could not delete the webhook.')
      } finally {
        busyId.value = null
      }
    },
  })
}

const askRotate = (hook) => {
  Object.assign(confirm, {
    open: true,
    title: 'New signing secret',
    message: `Requests to “${hook.name}” will be signed with a new secret from now on. Update your receiver right after.`,
    confirmText: 'Create new secret',
    danger: false,
    action: async () => {
      busyId.value = hook.id
      try {
        const res = await rotateWebhookSecret(hook.id)
        replaceHook(res)
        createdSecret.value = { name: hook.name, secret: res.signingSecret }
        secretCopied.value = false
      } catch (error) {
        notifyError(TITLE, error?.message || 'Could not create a new secret.')
      } finally {
        busyId.value = null
      }
    },
  })
}

const runConfirm = async () => {
  const action = confirm.action
  confirm.open = false
  confirm.action = null
  if (action) await action()
}

const copySecret = async () => {
  try {
    await navigator.clipboard.writeText(createdSecret.value?.secret || '')
    secretCopied.value = true
  } catch {
    notifyError(TITLE, 'Could not copy. Select the secret and copy it manually.')
  }
}

const statusTone = (hook) => {
  if (!hook.enabled) return 'off'
  if (!hook.lastStatus) return 'idle'
  if (hook.lastStatus === 'ok') return 'ok'
  if (hook.lastStatus === 'pending') return 'warn'
  return 'bad'
}

const statusText = (hook) => {
  const when = hook.lastDeliveryAt ? formatRelativeTime(hook.lastDeliveryAt) : ''
  if (!hook.enabled) return 'Off: nothing is sent'
  switch (hook.lastStatus) {
    case 'ok':
      return `Delivered ${when}${hook.lastCode ? ` · HTTP ${hook.lastCode}` : ''}`
    case 'pending':
      return `Retrying · ${hook.lastError || 'last attempt failed'}`
    case 'skipped':
      return `Skipped ${when} · ${hook.lastError}`
    case 'failed':
      return `Failed ${when} · ${hook.lastError || 'no answer'}`
    default:
      return 'Nothing sent yet'
  }
}

const deliveryTone = (status) =>
  ({ ok: 'tone-signal', failed: 'tone-danger', pending: 'tone-warn', skipped: 'wh-badge-off' })[status] || 'wh-badge-off'
const deliveryLabel = (status) =>
  ({ ok: 'Sent', failed: 'Failed', pending: 'Retrying', skipped: 'Skipped' })[status] || status

onMounted(async () => {
  await load()
  const kind = String(route.query.add || '')
  if (kind && KINDS.some((k) => k.id === kind)) openCreate(kind)
})
</script>

<style scoped>
.wh-loading {
  padding: 28px;
  color: var(--app-text-muted);
}

.wh-secret {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px 18px;
  border-color: color-mix(in srgb, var(--app-accent) 45%, transparent);
}

.wh-secret__text strong {
  color: var(--app-heading);
}

.wh-secret__text p {
  margin: 4px 0 0;
  font-size: 13px;
  color: var(--app-text-muted);
}

.wh-secret code {
  font-family: var(--font-mono);
}

/* Empty state */
.wh-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
  padding: 44px 24px 32px;
  text-align: center;
}

.wh-empty__copy {
  max-width: 560px;
}

.wh-empty__icon {
  display: inline-grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 12px;
  border-radius: 14px;
  color: var(--app-accent);
  background: color-mix(in srgb, var(--app-accent) 12%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--app-accent) 30%, transparent);
}

.wh-empty__icon svg {
  width: 24px;
  height: 24px;
}

.wh-empty h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 600;
  color: var(--app-heading);
}

.wh-empty p {
  margin: 0;
  color: var(--app-text-muted);
  font-size: 14px;
  line-height: 1.55;
}

.wh-kinds {
  display: grid;
  grid-template-columns: repeat(4, minmax(150px, 1fr));
  gap: 12px;
  width: 100%;
  max-width: 820px;
}

.wh-kind {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 18px 12px;
  border-radius: var(--radius-lg, 12px);
  border: 0.5px solid var(--app-border-strong);
  background: var(--app-surface-muted, transparent);
  color: var(--app-text);
  cursor: pointer;
  transition: border-color var(--dur-fast, 0.15s) ease, transform var(--dur-fast, 0.15s) ease, background-color var(--dur-fast, 0.15s) ease;
}

.wh-kind:hover {
  border-color: color-mix(in srgb, var(--app-accent) 60%, transparent);
  background: color-mix(in srgb, var(--app-accent) 6%, transparent);
  transform: translateY(-1px);
}

.wh-kind__label {
  font-weight: 600;
  color: var(--app-heading);
}

.wh-kind__desc {
  font-size: 12px;
  color: var(--app-text-muted);
}

.wh-kind__icon {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: var(--wh-tone);
  background: color-mix(in srgb, var(--wh-tone) 14%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--wh-tone) 32%, transparent);
}

.wh-kind__icon :deep(svg) {
  width: 19px;
  height: 19px;
}

.wh-kind__icon--sm {
  width: 24px;
  height: 24px;
  border-radius: 7px;
}

.wh-kind__icon--sm :deep(svg) {
  width: 14px;
  height: 14px;
}

.wh-tone-slack { --wh-tone: #e0a83f; }
.wh-tone-discord { --wh-tone: #8b93f8; }
.wh-tone-telegram { --wh-tone: #4fa8e0; }
.wh-tone-generic { --wh-tone: var(--dorian-viper-400, var(--app-accent)); }

/* Cards */
.wh-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(420px, 1fr));
  gap: 14px;  align-items: start;
}

.wh-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 18px;
}

.wh-card--off .wh-card__head,
.wh-card--off .wh-events {
  opacity: 0.6;
}

.wh-card__head {
  display: flex;
  align-items: center;
  gap: 12px;
}

.wh-card__title {
  flex: 1;
  min-width: 0;
}

.wh-card__title h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--app-heading);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wh-card__title p {
  margin: 2px 0 0;
  font-size: 12px;
  color: var(--app-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wh-events {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* Keep badge sizing; the view's global li rule would bump it to body size. */
.wh-events > .acct-badge {
  margin: 0;
  font-size: 11px;
  line-height: normal;
}

.acct-badge.wh-badge-off {
  --badge-tone: var(--app-label);
  opacity: 0.55;
  text-decoration: line-through;
}

.wh-status {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  font-size: 13px;
  color: var(--app-text-muted);
  min-width: 0;
}

.wh-status span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wh-status i {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--app-label);
}

.wh-status--ok i { background: var(--dorian-viper-400, var(--app-accent)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 20%, transparent); }
.wh-status--warn i { background: var(--dorian-warn, #e0a83f); }
.wh-status--bad i { background: var(--dorian-danger, #e15241); }
.wh-status--bad span { color: color-mix(in srgb, var(--dorian-danger, #e15241) 80%, var(--app-text)); }

.wh-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 12px;
  border-top: 0.5px solid var(--app-border);
}

.wh-card__delete {
  margin-left: auto;
}

.wh-deliveries ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

.wh-deliveries li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 10px;
  padding: 8px 0;
  border-top: 0.5px solid var(--app-border);
  font-size: 13px;
}

.wh-deliveries li:first-child {
  border-top: 0;
}

.wh-deliveries__title {
  min-width: 0;
  color: var(--app-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.wh-deliveries__title small {
  display: block;
  color: var(--app-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
}

.wh-deliveries__meta {
  color: var(--app-text-muted);
  font-size: 12px;
  white-space: nowrap;
}

.wh-doc-link {
  color: var(--dorian-viper-400, var(--app-accent));
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
}

.wh-doc-link:hover {
  text-decoration: underline;
}

.wh-foot .wh-doc-link {
  margin-left: 6px;
}

/* Switch */
.wh-switch {
  position: relative;
  display: inline-flex;
  flex: none;
  cursor: pointer;
}

.wh-switch input {
  position: absolute;
  opacity: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  cursor: pointer;
}

.wh-switch__track {
  width: 36px;
  height: 20px;
  border-radius: 999px;
  background: var(--app-border-strong);
  transition: background-color var(--dur-fast, 0.15s) ease;
  display: flex;
  align-items: center;
  padding: 2px;
}

.wh-switch__knob {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
  transition: transform var(--dur-fast, 0.15s) ease;
}

.wh-switch input:checked + .wh-switch__track {
  background: var(--dorian-viper-500, var(--app-accent));
}

.wh-switch input:checked + .wh-switch__track .wh-switch__knob {
  transform: translateX(16px);
}

.wh-switch input:focus-visible + .wh-switch__track {
  outline: 2px solid color-mix(in srgb, var(--app-accent) 75%, transparent);
  outline-offset: 2px;
}

/* Modal */
.wh-modal {
  max-width: 560px;
}

.wh-kind-pick {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.wh-kind-pick button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 9px 8px;
  border-radius: var(--radius-md, 8px);
  border: 0.5px solid var(--app-border-strong);
  background: transparent;
  color: var(--app-text);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.wh-kind-pick button.active {
  border-color: var(--app-accent);
  background: color-mix(in srgb, var(--app-accent) 10%, transparent);
  color: var(--app-heading);
}

.wh-fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

@media (max-width: 760px) {
  .wh-kinds,
  .wh-kind-pick {
    grid-template-columns: repeat(2, 1fr);
  }

  .wh-grid {
    grid-template-columns: 1fr;
  }

  .wh-card__delete {
    margin-left: 0;
  }
}
</style>
