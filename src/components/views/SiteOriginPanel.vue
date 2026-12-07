<template>
  <div class="origin-panel">
    <header class="origin-intro cfg-head">
      <div class="cfg-head__copy">
        <span class="cfg-head__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <template v-if="focus === 'certificate'"><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></template>
            <template v-else><rect x="4" y="4" width="16" height="6" rx="1.5" /><rect x="4" y="14" width="16" height="6" rx="1.5" /><path d="M8 7h.01M8 17h.01" /></template>
          </svg>
        </span>
        <div>
          <p class="cfg-head__kicker">{{ introKicker }}</p>
          <h4>{{ introTitle }}</h4>
          <p class="cfg-head__desc">{{ introHint }}</p>
        </div>
      </div>
      <div v-if="siteId && !loading && !loadError" class="origin-summary">
        <div v-if="showDomain" class="summary-chip">
          <span class="summary-chip__label">Hostname</span>
          <strong class="summary-chip__value">{{ displayDomain }}</strong>
        </div>
        <div v-if="showSsl" class="summary-chip">
          <span class="summary-chip__label">SSL</span>
          <strong class="summary-chip__value">
            <span class="cert-pill" :class="certStatusClass(snapshot.certificateStatus)">
              {{ formatCertStatus(snapshot.certificateStatus) }}
            </span>
          </strong>
        </div>
        <div v-if="showSsl" class="summary-chip">
          <span class="summary-chip__label">Provider</span>
          <strong class="summary-chip__value">{{ formatSslType(initial.sslType) }}</strong>
        </div>
      </div>
    </header>

    <p v-if="!siteId" class="helper-banner">Select a site to configure origin settings.</p>
    <p v-else-if="loading" class="helper-banner">Loading origin settings...</p>
    <p v-else-if="loadError" class="helper-banner helper-banner--error">{{ loadError }}</p>

    <template v-else>
      <section v-if="showDomain" class="origin-card" :class="{ 'origin-card--dirty': isDomainDirty }">
        <div class="origin-card__head">
          <div class="origin-card__title-row">
            <span class="step-badge" aria-hidden="true">1</span>
            <div>
              <h5>Domain</h5>
              <p>Public hostname clients resolve to reach this site through the CDN.</p>
            </div>
          </div>
          <span v-if="isDomainDirty" class="dirty-tag">Unsaved changes</span>
        </div>

        <div class="origin-card__body">
          <div class="form-field">
            <label for="origin-domain">Domain name</label>
            <div class="domain-input-row">
              <span class="domain-prefix" aria-hidden="true">https://</span>
              <input
                id="origin-domain"
                v-model="form.domain"
                type="text"
                placeholder="www.example.com"
                autocomplete="off"
                spellcheck="false"
                :disabled="savingDomain || savingSsl"
              />
            </div>
            <p class="field-hint">
              Use a fully qualified hostname without a path or scheme. Changes apply after you confirm.
            </p>
          </div>
        </div>

        <div class="origin-card__footer">
          <button
            class="ghost-btn"
            type="button"
            :disabled="!isDomainDirty || savingDomain"
            @click="resetDomain"
          >
            Discard
          </button>
          <button
            class="primary-btn"
            type="button"
            :disabled="!isDomainDirty || savingDomain || savingSsl"
            @click="saveDomain"
          >
            {{ savingDomain ? 'Saving...' : 'Confirm domain' }}
          </button>
        </div>
      </section>

      <section v-if="showSsl" class="origin-card" :class="{ 'origin-card--dirty': isSslDirty }">
        <div class="origin-card__head">
          <div class="origin-card__title-row">
            <span v-if="showDomain" class="step-badge" aria-hidden="true">2</span>
            <div>
              <h5>SSL settings</h5>
              <p>Choose how the edge presents a certificate for this domain over HTTPS.</p>
            </div>
          </div>
          <span v-if="isSslDirty" class="dirty-tag">Unsaved changes</span>
        </div>

        <div class="origin-card__body origin-card__body--ssl">
          <div class="ssl-status-bar">
            <div class="ssl-status-bar__item">
              <span class="ssl-status-bar__label">Live status</span>
              <span class="cert-pill" :class="certStatusClass(snapshot.certificateStatus)">
                {{ formatCertStatus(snapshot.certificateStatus) }}
              </span>
            </div>
            <div class="ssl-status-bar__item">
              <span class="ssl-status-bar__label">Expires</span>
              <span class="ssl-status-bar__value">{{ formatCertExpiry(snapshot.certificateExpiry) }}</span>
            </div>
            <div class="ssl-status-bar__item">
              <span class="ssl-status-bar__label">Saved provider</span>
              <span class="ssl-status-bar__value">{{ formatSslType(initial.sslType) }}</span>
            </div>
            <p class="ssl-status-bar__detail">{{ certStatusDetail(snapshot.certificateStatus) }}</p>
            <p v-if="snapshot.certificateError" class="ssl-status-bar__error">{{ snapshot.certificateError }}</p>
          </div>

          <div class="mode-block">
            <p class="mode-block__label">Certificate mode</p>
            <div class="type-grid" role="radiogroup" aria-label="Certificate type">
              <button
                v-for="mode in certificateModes"
                :key="mode.value"
                type="button"
                class="type-card"
                :class="{ active: certificateMode === mode.value }"
                role="radio"
                :aria-checked="certificateMode === mode.value"
                :disabled="savingDomain || savingSsl"
                @click="certificateMode = mode.value"
              >
                <span class="type-card__label">{{ mode.label }}</span>
                <span class="type-card__desc">{{ mode.description }}</span>
              </button>
            </div>
          </div>

          <div v-if="certificateMode === 'automatic'" class="subpanel">
            <div class="subpanel-label">Automatic provider</div>
            <p class="subpanel-hint">Let's Encrypt uses DNS-01. Add a DNS-only (grey cloud) CNAME <code>_acme-challenge.&lt;domain&gt;</code> → <code>acme-validation.dorian.center</code>. Do not proxy it. Issuance runs in the background after you confirm.</p>
            <div class="segmented" role="radiogroup" aria-label="Certificate provider">
              <button
                v-for="provider in automaticProviders"
                :key="provider.value"
                type="button"
                class="segmented__btn"
                :class="{ active: form.sslType === provider.value }"
                role="radio"
                :aria-checked="form.sslType === provider.value"
                :disabled="savingDomain || savingSsl || provider.soon"
                :title="provider.soon ? 'Coming soon — only Let\'s Encrypt is issued today' : undefined"
                @click="form.sslType = provider.value"
              >
                {{ provider.label }}<small v-if="provider.soon"> · soon</small>
              </button>
            </div>
          </div>

          <div v-if="certificateMode === 'manual'" class="subpanel subpanel--stack">
            <p class="subpanel-hint">Paste a PEM certificate and matching private key. Intermediate chain certificates can be included in the certificate field.</p>
            <div class="form-field">
              <label for="origin-ssl-cert">Certificate (PEM)</label>
              <textarea
                id="origin-ssl-cert"
                v-model="form.sslCert"
                rows="5"
                placeholder="-----BEGIN CERTIFICATE-----"
                :disabled="savingDomain || savingSsl"
              ></textarea>
            </div>
            <div class="form-field">
              <label for="origin-ssl-key">Private key (PEM)</label>
              <textarea
                id="origin-ssl-key"
                v-model="form.sslCertKey"
                rows="5"
                :placeholder="hasStoredKey ? 'Stored securely. Leave blank to keep the current private key.' : '-----BEGIN PRIVATE KEY-----'"
                :disabled="savingDomain || savingSsl"
              ></textarea>
            </div>
          </div>

          <div v-if="certificateMode === 'none'" class="ssl-none-note">
            HTTPS will not present a managed certificate until you pick automatic issuance or upload a manual cert.
          </div>
        </div>

        <div class="origin-card__footer">
          <button
            class="ghost-btn"
            type="button"
            :disabled="!isSslDirty || savingSsl"
            @click="resetSsl"
          >
            Discard
          </button>
          <button
            class="primary-btn"
            type="button"
            :disabled="!isSslDirty || savingSsl || savingDomain"
            @click="saveSsl"
          >
            {{ savingSsl ? 'Saving...' : 'Confirm SSL' }}
          </button>
        </div>
      </section>

      <section v-if="showServers" class="origin-card origin-card--servers">
        <div class="origin-card__head">
          <div class="origin-card__title-row">
            <span class="step-badge" aria-hidden="true">{{ showDomain ? '2' : '1' }}</span>
            <div>
              <h5 class="info-hint-heading">
                <span>Origin routing</span>
                <InfoHint
                  text="Add origin backends, then map each HTTP/HTTPS edge listen port to the origins that should serve it. Hover the info icons in the editor for details."
                  aria-label="Origin routing section help"
                />
              </h5>
            </div>
          </div>
        </div>
        <div class="origin-card__body origin-card__body--flush">
          <SiteOriginRoutesPanel :site-id="siteId" @updated="emit('updated')" />
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onUnmounted, reactive, ref, watch } from 'vue'
import InfoHint from '@/components/InfoHint.vue'
import { fetchSite, updateSite } from '@/api/sites'
import { notifyError, notifySuccess } from '@/utils/notify'
import {
  certStatusClass,
  certStatusDetail,
  formatCertExpiry,
  formatCertStatus,
  isCertIssuing,
} from '@/utils/certificate'
import { notifySiteEdgeSync } from '@/utils/siteEdgeSync'
import SiteOriginRoutesPanel from './SiteOriginRoutesPanel.vue'

const DOMAIN_TITLE = 'Domain'
const SSL_TITLE = 'SSL settings'

const props = defineProps({
  siteId: {
    type: [Number, String],
    default: null,
  },
  focus: {
    type: String,
    default: 'all',
  },
})

const showDomain = computed(() => props.focus !== 'certificate')
const showSsl = computed(() => props.focus !== 'origin')
const showServers = computed(() => props.focus !== 'certificate')

const introKicker = computed(() => (props.focus === 'certificate' ? 'HTTPS' : 'Site origin'))
const introTitle = computed(() => {
  if (props.focus === 'certificate') return 'Certificates'
  if (props.focus === 'origin') return 'Hostname and origin routing'
  return 'Domain, SSL & origin routing'
})
const introHint = computed(() => {
  if (props.focus === 'certificate') {
    return 'Choose how this domain presents HTTPS: automatic issuance or a certificate you upload.'
  }
  if (props.focus === 'origin') {
    return 'Use one hostname, then map each HTTP/HTTPS listen port to its origin pool.'
  }
  return 'Point traffic at this site’s hostname, choose how HTTPS is terminated, then map listen ports to origin backends.'
})

const emit = defineEmits(['updated'])

const automaticProviders = [
  { value: 'letsencrypt', label: "Let's Encrypt" },
  { value: 'zerossl', label: 'ZeroSSL', soon: true },
  { value: 'googletrust', label: 'Google Trust', soon: true },
]

const certificateModes = [
  {
    value: 'none',
    label: 'Not configured',
    description: 'Disable HTTPS certificates for now',
  },
  {
    value: 'automatic',
    label: 'Automatic',
    description: 'Issue & renew via a trusted CA',
  },
  {
    value: 'manual',
    label: 'Manual',
    description: 'Upload your own cert and key',
  },
]

const loading = ref(false)
const savingDomain = ref(false)
const savingSsl = ref(false)
const loadError = ref('')

const snapshot = reactive({
  status: 'ENABLE',
  wafId: null,
  certificateStatus: 'none',
  certificateExpiry: null,
  certificateError: '',
  cacheRatio: 0,
  bandwidth: 0,
  serverIds: [],
})

const form = reactive({
  domain: '',
  sslType: 'none',
  sslCert: '',
  sslCertKey: '',
})

const initial = reactive({
  domain: '',
  sslType: 'none',
  sslCert: '',
  sslCertKey: '',
  hasSslCertKey: false,
})

// The API never returns the private key; a blank key on save keeps the stored one.
const hasStoredKey = computed(
  () => initial.hasSslCertKey && String(initial.sslType || '').toLowerCase() === 'custom',
)

const displayDomain = computed(() => initial.domain.trim() || 'Not set')

const certificateMode = computed({
  get() {
    const sslType = String(form.sslType || 'none').toLowerCase()
    if (sslType === 'custom') return 'manual'
    if (['letsencrypt', 'zerossl', 'googletrust', 'managed'].includes(sslType)) return 'automatic'
    return 'none'
  },
  set(mode) {
    if (mode === 'none') {
      form.sslType = 'none'
      form.sslCert = ''
      form.sslCertKey = ''
      return
    }
    if (mode === 'manual') {
      form.sslType = 'custom'
      return
    }
    if (mode === 'automatic') {
      const current = String(form.sslType || '').toLowerCase()
      if (!['letsencrypt', 'zerossl', 'googletrust'].includes(current)) {
        form.sslType = 'letsencrypt'
      }
      form.sslCert = ''
      form.sslCertKey = ''
    }
  },
})

const isDomainDirty = computed(
  () => form.domain.trim() !== initial.domain.trim(),
)

const isSslDirty = computed(
  () =>
    String(form.sslType || '') !== String(initial.sslType || '')
    || String(form.sslCert || '') !== String(initial.sslCert || '')
    || String(form.sslCertKey || '') !== String(initial.sslCertKey || ''),
)

const formatSslType = (value) => {
  const map = {
    none: 'Not configured',
    letsencrypt: "Let's Encrypt",
    zerossl: 'ZeroSSL',
    googletrust: 'Google Trust',
    custom: 'Manual',
    managed: 'Managed',
  }
  return map[String(value || 'none').toLowerCase()] || String(value || '—')
}

const applySite = (site) => {
  snapshot.status = site.status || 'ENABLE'
  snapshot.wafId = site.wafId ?? null
  snapshot.certificateStatus = site.certificateStatus || 'none'
  snapshot.certificateExpiry = site.certificateExpiry || null
  snapshot.certificateError = site.certificateError || ''
  snapshot.cacheRatio = site.cacheRatio ?? 0
  snapshot.bandwidth = site.bandwidth ?? 0
  snapshot.serverIds = Array.isArray(site.serverIds) ? [...site.serverIds] : []

  form.domain = site.domain || ''
  form.sslType = site.sslType || 'none'
  form.sslCert = site.sslCert || ''
  form.sslCertKey = ''

  initial.domain = form.domain
  initial.sslType = form.sslType
  initial.sslCert = form.sslCert
  initial.sslCertKey = ''
  initial.hasSslCertKey = Boolean(site.hasSslCertKey)
}

const loadSite = async () => {
  if (!props.siteId) {
    loadError.value = ''
    applySite({})
    return
  }
  loading.value = true
  loadError.value = ''
  try {
    const site = await fetchSite(props.siteId)
    applySite(site || {})
  } catch (error) {
    applySite({})
    loadError.value = error?.message || 'Could not load origin settings.'
  } finally {
    loading.value = false
  }
}

const resetDomain = () => {
  form.domain = initial.domain
}

const resetSsl = () => {
  form.sslType = initial.sslType
  form.sslCert = initial.sslCert
  form.sslCertKey = initial.sslCertKey
}

const normalizeDomain = (value) => {
  let domain = String(value || '').trim().toLowerCase()
  domain = domain.replace(/^https?:\/\//i, '').replace(/\/.*$/, '')
  return domain
}

const validateDomain = (domain) => {
  if (!domain) return 'Domain name is required.'
  if (/\s/.test(domain)) return 'Domain name cannot contain spaces.'
  if (domain.includes('/')) return 'Enter a hostname only, without a path.'
  return ''
}

const validateSsl = () => {
  if (String(form.sslType || '').toLowerCase() === 'custom') {
    if (!form.sslCert.trim() || (!form.sslCertKey.trim() && !hasStoredKey.value)) {
      return 'Manual SSL requires both certificate and private key.'
    }
  }
  return ''
}

const buildPayload = ({ domain, sslType, sslCert, sslCertKey }) => {
  const normalizedSslType = String(sslType || 'none').toLowerCase()
  const isNone = normalizedSslType === 'none'
  return {
    domain,
    status: snapshot.status,
    wafId: snapshot.wafId,
    certificateStatus: isNone ? 'none' : snapshot.certificateStatus,
    certificateExpiry: isNone
      ? null
      : (snapshot.certificateExpiry
        ? new Date(snapshot.certificateExpiry).toISOString()
        : null),
    cacheRatio: Number(snapshot.cacheRatio) || 0,
    bandwidth: Number(snapshot.bandwidth) || 0,
    sslType: normalizedSslType,
    sslCert: normalizedSslType === 'custom' ? String(sslCert || '').trim() : '',
    sslCertKey: normalizedSslType === 'custom' ? String(sslCertKey || '').trim() : '',
    serverIds: [...snapshot.serverIds],
  }
}

const persistSite = async (payload, title, successMessage) => {
  const updated = await updateSite(props.siteId, payload)
  applySite(updated || payload)
  notifySiteEdgeSync(title, updated?.edgeSync, { fallbackSuccess: successMessage })
  emit('updated', updated)
}

const saveDomain = async () => {
  if (!props.siteId || savingDomain.value || savingSsl.value || !isDomainDirty.value) return

  const domain = normalizeDomain(form.domain)
  form.domain = domain
  const validationError = validateDomain(domain)
  if (validationError) {
    notifyError(DOMAIN_TITLE, validationError)
    return
  }

  const payload = buildPayload({
    domain,
    sslType: initial.sslType,
    sslCert: initial.sslCert,
    sslCertKey: initial.sslCertKey,
  })

  savingDomain.value = true
  try {
    await persistSite(payload, DOMAIN_TITLE, 'Domain updated.')
  } catch (error) {
    notifyError(DOMAIN_TITLE, error?.message || 'Could not update domain.')
  } finally {
    savingDomain.value = false
  }
}

const saveSsl = async () => {
  if (!props.siteId || savingSsl.value || savingDomain.value || !isSslDirty.value) return

  const validationError = validateSsl()
  if (validationError) {
    notifyError(SSL_TITLE, validationError)
    return
  }

  if (!initial.domain.trim()) {
    notifyError(SSL_TITLE, 'Set and confirm a domain before updating SSL.')
    return
  }

  const payload = buildPayload({
    domain: initial.domain.trim(),
    sslType: form.sslType,
    sslCert: form.sslCert,
    sslCertKey: form.sslCertKey,
  })

  savingSsl.value = true
  try {
    const isLetsEncrypt = String(form.sslType || '').toLowerCase() === 'letsencrypt'
    await persistSite(
      payload,
      SSL_TITLE,
      isLetsEncrypt
        ? "Let's Encrypt issuance started. The certificate will appear when DNS-01 completes."
        : 'SSL settings updated.',
    )
  } catch (error) {
    notifyError(SSL_TITLE, error?.message || 'Could not update SSL settings.')
  } finally {
    savingSsl.value = false
  }
}

let certPollTimer = null
const stopCertPoll = () => {
  if (certPollTimer) {
    clearInterval(certPollTimer)
    certPollTimer = null
  }
}
const refreshCertStatus = async () => {
  if (!props.siteId) return
  try {
    const site = await fetchSite(props.siteId)
    const previous = String(snapshot.certificateStatus || '').toLowerCase()
    snapshot.certificateStatus = site?.certificateStatus || 'none'
    snapshot.certificateExpiry = site?.certificateExpiry || null
    snapshot.certificateError = site?.certificateError || ''
    const status = String(site?.certificateStatus || '').toLowerCase()
    if (isCertIssuing(status)) return
    stopCertPoll()
    emit('updated', site)
    if (isCertIssuing(previous) && (status === 'valid' || status === 'expiring')) {
      notifySuccess(SSL_TITLE, "Let's Encrypt certificate is ready.")
    }
    if (isCertIssuing(previous) && status === 'failed') {
      notifyError(SSL_TITLE, site?.certificateError || "Let's Encrypt issuance failed.")
    }
  } catch {
    // Keep polling while issuance is in progress.
  }
}
const startCertPoll = () => {
  if (certPollTimer || !props.siteId) return
  void refreshCertStatus()
  certPollTimer = setInterval(() => {
    void refreshCertStatus()
  }, 3000)
}

watch(
  () => snapshot.certificateStatus,
  (status) => {
    if (isCertIssuing(status)) {
      startCertPoll()
      return
    }
    stopCertPoll()
  },
  { immediate: true },
)

watch(
  () => props.siteId,
  () => {
    stopCertPoll()
    void loadSite()
  },
  { immediate: true },
)

onUnmounted(stopCertPoll)
</script>

<style scoped>
.origin-panel {
  --cfg-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.origin-intro {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 2px 0 0;
}

.origin-kicker {
  margin: 0 0 3px;
  font-family: var(--font-label);
  font-size: var(--type-label);
  font-weight: 650;
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--dorian-viper-400, var(--app-accent));
}

.origin-intro h4 {
  margin: 0 0 4px;
  font-size: 1.15rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--app-heading);
}

.panel-desc {
  margin: 0;
  max-width: 42rem;
  color: var(--app-text-muted);
  font-size: 13px;
  line-height: 1.45;
}

.origin-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
  flex-shrink: 0;
}

.summary-chip {
  min-width: 112px;
  padding: 9px 12px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-chip__label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.summary-chip__value {
  font-size: 13px;
  font-weight: 650;
  color: var(--app-heading);
  word-break: break-all;
}

.helper-banner {
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--cfg-radius);
  border: 1px dashed var(--app-border);
  background: color-mix(in srgb, var(--app-surface-elevated) 70%, transparent);
  color: var(--app-text-muted);
  font-size: 13px;
}

.helper-banner--error {
  border-color: rgba(225, 82, 65, 0.35);
  color: #e15241;
  background: rgba(225, 82, 65, 0.08);
}

.origin-card {
  display: flex;
  flex-direction: column;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.origin-card--dirty {
  border-color: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 45%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 10%, transparent);
}

.origin-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 12px;
  border-bottom: 0.5px solid var(--app-border);
}

.origin-card__title-row {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.step-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: var(--radius-md);
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 13%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 30%, transparent);
  color: var(--dorian-viper-400, var(--app-accent));
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  flex-shrink: 0;
}

.origin-card__head h5 {
  margin: 0 0 3px;
  font-size: 14px;
  font-weight: 650;
  color: var(--app-heading);
}

.origin-card__head p {
  margin: 0;
  font-size: 12.5px;
  color: var(--app-text-muted);
  line-height: 1.4;
}

.dirty-tag {
  flex-shrink: 0;
  margin-top: 2px;
  padding: 3px 9px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--dorian-warn, #e0a83f) 13%, transparent);
  border: 0.5px solid color-mix(in srgb, var(--dorian-warn, #e0a83f) 30%, transparent);
  color: var(--dorian-warn, #e0a83f);
  font-family: var(--font-label);
  font-size: var(--type-label);
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.origin-card__body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
}

.origin-card__body--ssl {
  gap: 16px;
}

.origin-card__body--flush {
  padding: 8px 10px 12px;
}

.origin-card__footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  padding: 10px 16px;
  border-top: 0.5px solid var(--app-border);
  background: var(--app-surface);
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-field label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.domain-input-row {
  display: flex;
  align-items: stretch;
  border: 1px solid var(--app-input-border);
  border-radius: var(--radius-md);
  background: var(--app-input-bg);
  overflow: hidden;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.domain-input-row:focus-within {
  border-color: var(--app-accent);
  box-shadow: 0 0 0 2px var(--app-accent-soft);
}

.domain-prefix {
  display: inline-flex;
  align-items: center;
  padding: 0 12px;
  border-right: 1px solid var(--app-input-border);
  background: color-mix(in srgb, var(--app-surface) 80%, transparent);
  color: var(--app-text-muted);
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 12.5px;
  font-weight: 600;
  white-space: nowrap;
}

.domain-input-row input {
  flex: 1;
  min-width: 0;
  border: 0;
  outline: none;
  padding: 10px 12px;
  font-size: 13.5px;
  color: var(--app-text);
  background: transparent;
}

.form-field textarea {
  border: 1px solid var(--app-input-border);
  border-radius: var(--radius-sm);
  padding: 10px 12px;
  font-size: 12px;
  color: var(--app-text);
  background: var(--app-input-bg);
  outline: none;
  resize: vertical;
  min-height: 110px;
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  line-height: 1.45;
}

.form-field textarea:focus {
  border-color: var(--app-accent);
  box-shadow: 0 0 0 2px var(--app-accent-soft);
}

.field-hint,
.subpanel-hint,
.ssl-none-note {
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
  color: var(--app-text-muted);
}

.ssl-none-note {
  padding: 12px;
  border-radius: var(--cfg-radius);
  background: color-mix(in srgb, var(--app-surface) 80%, transparent);
  border: 1px dashed var(--app-border);
}

.ssl-status-bar {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  background: var(--app-surface);
  border: 0.5px solid var(--app-border);
}

.ssl-status-bar__detail,
.ssl-status-bar__error {
  grid-column: 1 / -1;
  margin: 0;
  font-size: 12px;
  line-height: 1.45;
}

.ssl-status-bar__detail {
  color: var(--app-text-muted);
}

.ssl-status-bar__error {
  padding: 8px 10px;
  border-radius: var(--radius-sm);
  background: rgba(225, 82, 65, 0.08);
  color: #e15241;
  word-break: break-word;
}

.ssl-status-bar__item {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.ssl-status-bar__label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.ssl-status-bar__value {
  font-size: 13px;
  font-weight: 650;
  color: var(--app-heading);
}

.cert-pill {
  display: inline-flex;
  align-items: center;
  width: fit-content;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 11px;
  font-weight: 650;
  border: 1px solid transparent;
}

.cert-pill.is-valid {
  color: var(--dorian-viper-400, #3fbd85);
  background: rgba(46, 158, 108, 0.12);
  border-color: rgba(46, 158, 108, 0.26);
}

.cert-pill.is-expiring {
  color: #e0a83f;
  background: rgba(224, 168, 63, 0.12);
  border-color: rgba(224, 168, 63, 0.26);
}

.cert-pill.is-expired,
.cert-pill.is-failed {
  color: #e15241;
  background: rgba(225, 82, 65, 0.12);
  border-color: rgba(225, 82, 65, 0.26);
}

.cert-pill.is-pending {
  color: #5b9df0;
  background: rgba(91, 157, 240, 0.12);
  border-color: rgba(91, 157, 240, 0.26);
}

.cert-pill.is-none {
  color: var(--app-text-muted);
  background: rgba(139, 151, 143, 0.1);
  border-color: rgba(139, 151, 143, 0.2);
}

.mode-block__label,
.subpanel-label {
  margin: 0 0 8px;
  font-size: 10.5px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.type-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  min-height: 76px;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
  color: var(--app-text);
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.type-card:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--app-accent) 45%, var(--app-border));
}

.type-card.active {
  border-color: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 50%, transparent);
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 9%, var(--app-surface));
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 10%, transparent);
}

.type-card:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.type-card__label {
  font-size: 13.5px;
  font-weight: 650;
  color: var(--app-heading);
}

.type-card.active .type-card__label {
  color: var(--dorian-viper-400, var(--app-accent));
}

.type-card__desc {
  font-size: 12px;
  line-height: 1.4;
  color: var(--app-text-muted);
}

.subpanel {
  padding: 14px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface);
}

.subpanel--stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.segmented {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
}

.segmented__btn {
  border: 0;
  background: transparent;
  color: var(--app-text-muted);
  border-radius: var(--radius-md);
  padding: 6px 12px;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, color 0.15s ease;
}

.segmented__btn:hover:not(.active):not(:disabled) {
  color: var(--app-heading);
}

.segmented__btn.active {
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 14%, var(--app-surface));
  color: var(--dorian-viper-400, var(--app-accent));
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 40%, transparent);
}

.segmented__btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .origin-intro {
    flex-direction: column;
  }

  .origin-summary {
    justify-content: flex-start;
    width: 100%;
  }

  .ssl-status-bar,
  .type-grid {
    grid-template-columns: 1fr;
  }
}
</style>
