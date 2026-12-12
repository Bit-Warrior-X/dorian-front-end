<template>
  <Teleport to="body">
    <div
      v-modal="() => emit('close')"
      v-if="event"
      class="notice-dialog"
      @click="emit('close')"
    >
      <div
        class="notice-dialog__card"
        role="dialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        @click.stop
      >
        <header class="notice-dialog__head">
          <div class="notice-dialog__badge" :class="toneClass" aria-hidden="true">{{ badge }}</div>
          <div class="notice-dialog__titles">
            <h3 :id="titleId">{{ headline }}</h3>
            <p>{{ summary }}</p>
          </div>
          <button class="notice-dialog__close" type="button" aria-label="Close" @click="emit('close')">
            <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        <dl class="notice-dialog__facts">
          <div v-for="row in rows" :key="row.label">
            <dt>{{ row.label }}</dt>
            <dd :class="{ mono: row.mono }">{{ row.value }}</dd>
          </div>
        </dl>

        <section v-if="blockedIps.length" class="notice-dialog__block">
          <h4>Blocked sources</h4>
          <ul>
            <li v-for="ip in blockedIps" :key="ip" class="mono">{{ ip }}</li>
          </ul>
          <p v-if="moreIPs > 0">and {{ moreIPs }} more</p>
        </section>

        <footer class="notice-dialog__foot">
          <p class="notice-dialog__hint">{{ footerHint }}</p>
          <button type="button" class="notice-dialog__done" @click="emit('close')">Close</button>
        </footer>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted } from 'vue'

const props = defineProps({
  event: { type: Object, default: null },
})

const emit = defineEmits(['close'])
const titleId = 'security-notice-title'

const formatWhen = (value) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return String(value)
  return date.toLocaleString([], {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
}

const humanizeSignal = (raw) => {
  const text = String(raw || '').trim()
  if (!text) return ''
  if (/CONNECTION_LIMIT/i.test(text)) return 'TCP connection limit'
  return text
    .replace(/^EVENT_/i, '')
    .replace(/_PROTECION_MODE_/g, ' protection ')
    .replace(/_ATTACK_/g, ' ')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase())
}

const parsed = computed(() => {
  const event = props.event || {}
  const description = String(event.description || '')
  const attackType = String(event.attackType || event.data || '').trim()
  const ip = String(event.sourceIp || '').trim()
    || (description.match(/\bIP\s+([^\s,]+)/i)?.[1] || '')
  const ttl = String(event.ttl || '').trim()
    || (description.match(/\bfor\s+(\d+)\s+seconds?/i)?.[1] || '')
  const isConnectionLimit = /CONNECTION_LIMIT/i.test(attackType)
    || /CONNECTION_LIMIT/i.test(description)
  const isProtection = String(event.command || '') === 'report_protection'
    || /protection/i.test(String(event.title || ''))
  const isLicense = String(event.command || '') === 'report_license'
    || /license/i.test(String(event.title || ''))
  return { event, description, attackType, ip, ttl, isConnectionLimit, isProtection, isLicense }
})

const badge = computed(() => {
  if (parsed.value.isLicense) return 'License'
  if (parsed.value.isProtection) return 'L4'
  if (parsed.value.isConnectionLimit) return 'L4'
  const title = String(props.event?.title || '').toLowerCase()
  if (title.includes('l7') || title.includes('waf')) return 'L7'
  return 'Notice'
})

const toneClass = computed(() => {
  if (parsed.value.isLicense) return 'tone-warn'
  if (parsed.value.isConnectionLimit) return 'tone-warn'
  if (parsed.value.isProtection) return 'tone-l4'
  return 'tone-muted'
})

const headline = computed(() => {
  if (parsed.value.isConnectionLimit) return 'TCP connection limit reached'
  if (parsed.value.isProtection) {
    const signal = humanizeSignal(parsed.value.attackType || parsed.value.description)
    return signal || 'Protection mode'
  }
  if (parsed.value.isLicense) return String(props.event?.title || 'License notice')
  const title = String(props.event?.title || '').trim()
  if (title && !/^ddos attack detected$/i.test(title)) return title
  return humanizeSignal(parsed.value.attackType) || 'Security notice'
})

const summary = computed(() => {
  const { ip, ttl, isConnectionLimit, isProtection, isLicense, description, attackType } = parsed.value
  if (isConnectionLimit) {
    const who = ip || 'A source IP'
    const forHowLong = ttl ? ` for ${ttl}s` : ''
    return `${who} opened too many concurrent TCP connections and was blocked${forHowLong}. This is a per-IP connection limit, not a volumetric flood attack.`
  }
  if (isProtection) {
    const signal = humanizeSignal(attackType || description)
    return signal
      ? `Edge protection signal: ${signal}.`
      : 'Edge protection mode changed.'
  }
  if (isLicense) return description || 'License state reported by the edge.'
  return description || 'One-off security signal that is not part of a full attack window.'
})

const footerHint = computed(() => {
  if (parsed.value.isConnectionLimit) {
    return 'Notices are edge signals outside a named attack episode. Connection-limit blocks usually do not open Attack Console.'
  }
  return 'Notices are edge signals that are not tied to a full L4/L7 attack episode.'
})

const blockedIps = computed(() => (Array.isArray(props.event?.blockedIps) ? props.event.blockedIps : []))
const moreIPs = computed(() => Math.max(0, Number(props.event?.ipCount || 0) - blockedIps.value.length))

const rows = computed(() => {
  const { event, ip, ttl, attackType, isConnectionLimit } = parsed.value
  const items = []
  const when = formatWhen(event.startedAt || event.createdAt)
  if (when) items.push({ label: 'When', value: when })
  if (event.serverName) items.push({ label: 'Edge', value: event.serverName })
  if (ip) items.push({ label: 'Source IP', value: ip, mono: true })
  if (ttl) {
    items.push({
      label: isConnectionLimit ? 'Blocked for' : 'TTL',
      value: /^\d+$/.test(ttl) ? `${ttl} seconds` : ttl,
    })
  }
  if (attackType && !isConnectionLimit) {
    items.push({ label: 'Signal', value: humanizeSignal(attackType) || attackType })
  }
  if (Number(event.ipCount) > 0 && !ip) {
    items.push({ label: 'Blocked sources', value: String(event.ipCount) })
  }
  return items
})

const onKeydown = (event) => {
  if (event.key === 'Escape' && props.event) emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<style scoped>
.notice-dialog {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 24px;
  background: var(--app-overlay, rgba(0, 0, 0, 0.5));
  backdrop-filter: blur(3px);
}

.notice-dialog__card {
  width: min(440px, 100%);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 18px 18px 16px;
  border-radius: var(--radius-xl);
  border: 0.5px solid var(--app-border-strong, var(--app-border));
  background: var(--app-surface-solid, var(--app-surface));
  box-shadow: 0 24px 60px -20px rgba(0, 0, 0, 0.45);
}

.notice-dialog__head {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  align-items: start;
}

.notice-dialog__badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 24px;
  padding: 0 8px;
  border-radius: 999px;
  font-family: var(--font-label);
  font-size: var(--type-label);
  font-weight: 650;
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.notice-dialog__badge.tone-l4 {
  background: color-mix(in srgb, var(--dorian-viper-500, #2e9e6c) 16%, transparent);
  color: var(--dorian-viper-400, var(--app-accent));
}

.notice-dialog__badge.tone-warn {
  background: color-mix(in srgb, var(--dorian-warn, #e0a83f) 18%, transparent);
  color: var(--dorian-warn, #c48920);
}

.notice-dialog__badge.tone-muted {
  background: var(--app-surface-muted, var(--app-border));
  color: var(--app-text-muted);
}

.notice-dialog__titles h3 {
  margin: 0;
  font-size: 16px;
  font-weight: 650;
  line-height: 1.3;
  color: var(--app-heading);
}

.notice-dialog__titles p {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--app-text-secondary, var(--app-text-muted));
}

.notice-dialog__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 0;
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--app-text-muted);
  cursor: pointer;
}

.notice-dialog__close:hover {
  background: var(--app-surface-muted, color-mix(in srgb, #000 6%, transparent));
  color: var(--app-heading);
}

.notice-dialog__close svg {
  width: 16px;
  height: 16px;
}

.notice-dialog__facts {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted, color-mix(in srgb, var(--app-border) 55%, transparent));
}

.notice-dialog__facts > div {
  display: grid;
  grid-template-columns: 110px minmax(0, 1fr);
  gap: 12px;
  align-items: baseline;
}

.notice-dialog__facts dt {
  margin: 0;
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.notice-dialog__facts dd {
  margin: 0;
  color: var(--app-heading);
  word-break: break-word;
}

.notice-dialog__facts .mono,
.mono {
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 12.5px;
}

.notice-dialog__block h4 {
  margin: 0 0 8px;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.notice-dialog__block ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.notice-dialog__block li {
  padding: 6px 0;
  border-top: 1px solid var(--app-border);
  color: var(--app-heading);
}

.notice-dialog__block p {
  margin: 8px 0 0;
  font-size: 12px;
  color: var(--app-text-muted);
}

.notice-dialog__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.notice-dialog__hint {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--app-text-muted);
}

.notice-dialog__done {
  flex: none;
  padding: 8px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-md);
  background: var(--app-surface-muted, transparent);
  color: var(--app-heading);
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.notice-dialog__done:hover {
  border-color: var(--app-border-strong, var(--app-border));
}
</style>
