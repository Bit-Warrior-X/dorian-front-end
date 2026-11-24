<template>
  <div class="protect-panel cfg-subpanel cfg-subpanel--embedded">
    <header class="cfg-subpanel__intro cfg-head">
      <div class="cfg-head__copy">
        <span class="cfg-head__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /><path d="M9 12l2 2 4-4" /></svg>
        </span>
        <div>
          <p class="cfg-subpanel__kicker cfg-head__kicker">Protect</p>
          <h4>HTTP application protection</h4>
          <p class="cfg-head__desc">
            Pick a protection level for this site. Profiles use your existing WAF engines; Advanced rules stay available for experts.
          </p>
        </div>
      </div>
    </header>

    <div v-if="statusError" class="protect-banner protect-banner--warn">{{ statusError }}</div>

    <section class="protect-status" aria-label="Protection status">
      <div class="protect-status__card">
        <span class="protect-status__label">Blocked (24h)</span>
        <strong class="protect-status__value">{{ formatCount(blockedTotal) }}</strong>
      </div>
      <div class="protect-status__card">
        <span class="protect-status__label">Top rule</span>
        <strong class="protect-status__value protect-status__value--sm">{{ topRuleLabel }}</strong>
      </div>
      <div class="protect-status__card protect-status__card--link">
        <RouterLink class="protect-status__link" :to="{ name: 'firewall-analytics', query: siteId ? { siteId: String(siteId) } : {} }">
          Open Firewall analytics
        </RouterLink>
      </div>
    </section>

    <section class="protect-profiles" aria-label="Protection profiles">
      <h5 class="protect-section-title">Profile</h5>
      <div class="protect-profile-grid">
        <button
          v-for="item in profileCards"
          :key="item.key"
          type="button"
          class="protect-profile"
          :class="{
            'is-active': activeKey === item.key,
            'is-busy': busy,
          }"
          :disabled="busy || !item.wafRuleId"
          @click="selectProfile(item.key)"
        >
          <span class="protect-profile__label">{{ item.label }}</span>
          <span class="protect-profile__promise">{{ item.promise }}</span>
        </button>
        <button
          type="button"
          class="protect-profile"
          :class="{ 'is-active': activeKey === PROTECTION_KEYS.CUSTOM, 'is-busy': busy }"
          :disabled="busy"
          @click="selectCustom"
        >
          <span class="protect-profile__label">Custom</span>
          <span class="protect-profile__promise">
            {{ activeKey === PROTECTION_KEYS.CUSTOM ? (site?.wafName || 'Site-specific rule set') : 'Fork the current pack and edit advanced rules.' }}
          </span>
        </button>
      </div>
    </section>

    <section class="protect-intents" aria-label="Protection intents">
      <h5 class="protect-section-title">Quick tuning</h5>
      <p class="protect-section-lead">
        Changing a toggle on a shared profile creates a custom copy for this site only.
      </p>

      <div class="protect-intent-list">
        <label class="protect-intent">
          <input
            type="checkbox"
            :checked="intents.floodProtection"
            :disabled="busy || activeKey === PROTECTION_KEYS.OFF"
            @change="onToggle('floodProtection', $event.target.checked)"
          />
          <span>
            <strong>Stop request floods</strong>
            <small>Anti-CC and per-second limits on the whole site</small>
          </span>
        </label>

        <label class="protect-intent">
          <input
            type="checkbox"
            :checked="intents.scannerProtection"
            :disabled="busy || activeKey === PROTECTION_KEYS.OFF"
            @change="onToggle('scannerProtection', $event.target.checked)"
          />
          <span>
            <strong>Block scanners</strong>
            <small>Throttle clients that keep hitting 404 responses</small>
          </span>
        </label>

        <label class="protect-intent">
          <input
            type="checkbox"
            :checked="intents.blockHighRiskCountries"
            :disabled="busy || activeKey === PROTECTION_KEYS.OFF"
            @change="onToggle('blockHighRiskCountries', $event.target.checked)"
          />
          <span>
            <strong>Block high-risk countries</strong>
            <small>GEO deny for China, Russia, Iran, and North Korea</small>
          </span>
        </label>

        <label class="protect-intent">
          <input
            type="checkbox"
            :checked="intents.challengeBots"
            :disabled="busy || activeKey === PROTECTION_KEYS.OFF || !intents.floodProtection"
            @change="onToggle('challengeBots', $event.target.checked)"
          />
          <span>
            <strong>Challenge suspected bots</strong>
            <small>Use Challenge instead of a plain return code on flood rules</small>
          </span>
        </label>
      </div>

      <div class="protect-block-style">
        <span class="protect-block-style__label">Block style</span>
        <div class="protect-block-style__options">
          <button
            v-for="style in BLOCK_STYLES"
            :key="style.id"
            type="button"
            class="protect-chip"
            :class="{ 'is-active': intents.blockStyle === style.id }"
            :disabled="busy || activeKey === PROTECTION_KEYS.OFF"
            :title="style.hint"
            @click="onBlockStyle(style.id)"
          >
            {{ style.label }}
          </button>
        </div>
      </div>
    </section>

    <section class="protect-advanced">
      <button
        type="button"
        class="protect-advanced__toggle"
        :aria-expanded="showAdvanced ? 'true' : 'false'"
        @click="toggleAdvanced"
      >
        <span>{{ showAdvanced ? 'Hide advanced rules' : 'Show advanced rules' }}</span>
        <span class="protect-advanced__hint">Whitelist, blacklist, GEO, rate limits, headers, user agents</span>
      </button>

      <div v-if="showAdvanced" class="protect-advanced__body">
        <div v-if="needsForkForAdvanced" class="protect-banner">
          <p>
            This site uses the shared profile
            <strong>{{ site?.wafName || '—' }}</strong>.
            Editing advanced rules creates a custom copy for this site only.
          </p>
          <button
            type="button"
            class="cfg-btn cfg-btn--primary"
            :disabled="busy"
            @click="forkForAdvanced"
          >
            Customize for this site
          </button>
        </div>
        <WafPanel
          v-else
          :key="`waf-${siteId}-${site?.wafId || 0}-${advancedKey}`"
          :site-id="siteId"
          embedded
        />
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { fetchProtectionProfiles } from '@/api/wafRules'
import { fetchAntiCcRules, updateAntiCcRule } from '@/api/wafAntiCc'
import { fetchGeoRules, updateGeoRule, createGeoRule } from '@/api/wafGeoLocation'
import { fetchResponseRules, updateResponseRule } from '@/api/wafResponseFreq'
import { fetchSecondRules, updateSecondRule } from '@/api/wafSecondFreqLimit'
import { fetchSecuritySummary, fetchSecurityRuleTypes } from '@/api/securityAnalytics'
import { forkSiteWafRule, updateSite } from '@/api/sites'
import { notifyError, notifySuccess } from '@/utils/notify'
import { notifySiteEdgeSync } from '@/utils/siteEdgeSync'
import {
  BLOCK_STYLES,
  PROTECTION_KEYS,
  PROTECTION_PROFILE_META,
  behaviorToBlockStyle,
  blockStyleToBehavior,
  resolveSiteProtectionKey,
} from '@/utils/protectionProfiles'
import WafPanel from './WafPanel.vue'

const TITLE = 'Protect'

const props = defineProps({
  site: { type: Object, default: null },
  siteId: { type: [Number, String], default: null },
})

const emit = defineEmits(['updated'])

const profiles = ref([])
const busy = ref(false)
const showAdvanced = ref(false)
const advancedKey = ref(0)
const statusError = ref('')
const blockedTotal = ref(0)
const topRuleLabel = ref('—')
const intents = reactive({
  floodProtection: false,
  scannerProtection: false,
  blockHighRiskCountries: false,
  challengeBots: true,
  blockStyle: 'soft',
})

const activeKey = computed(() => resolveSiteProtectionKey(props.site, profiles.value))

const profileCards = computed(() =>
  PROTECTION_PROFILE_META.map((meta) => {
    const row = profiles.value.find((p) => p.key === meta.key)
    return {
      ...meta,
      wafRuleId: row?.wafRuleId || 0,
      description: row?.description || meta.promise,
    }
  }),
)

const needsForkForAdvanced = computed(
  () => String(props.site?.wafRole || '').toLowerCase() === 'predefined',
)

const scope = computed(() => ({ siteId: props.siteId }))

const formatCount = (value) => {
  const n = Number(value || 0)
  if (!Number.isFinite(n)) return '0'
  return n.toLocaleString()
}

const loadProfiles = async () => {
  try {
    const data = await fetchProtectionProfiles()
    profiles.value = Array.isArray(data) ? data : []
  } catch (error) {
    profiles.value = []
    statusError.value = error?.message || 'Protection profiles could not be loaded.'
  }
}

const loadStatus = async () => {
  if (!props.siteId) return
  try {
    const summary = await fetchSecuritySummary({ siteId: props.siteId, range: '24h' })
    const blocked =
      Number(summary?.blockRequestCounts ?? summary?.blockedRequestCount ?? summary?.blocked ?? 0) || 0
    blockedTotal.value = blocked
    const rules = await fetchSecurityRuleTypes({ siteId: props.siteId, range: '24h' }, blocked)
    const top = Array.isArray(rules) && rules.length ? rules[0] : null
    topRuleLabel.value = top?.label || top?.ruleType || (blocked ? 'WAF rule' : 'None yet')
    statusError.value = ''
  } catch (error) {
    blockedTotal.value = 0
    topRuleLabel.value = '—'
    statusError.value = ''
  }
}

const asList = (data) => (Array.isArray(data) ? data : [])

const loadIntents = async () => {
  if (!props.siteId || !props.site?.wafId || activeKey.value === PROTECTION_KEYS.OFF) {
    intents.floodProtection = false
    intents.scannerProtection = false
    intents.blockHighRiskCountries = false
    intents.challengeBots = true
    intents.blockStyle = 'soft'
    return
  }
  try {
    const [antiCc, second, response, geo] = await Promise.all([
      fetchAntiCcRules(scope.value),
      fetchSecondRules(scope.value),
      fetchResponseRules(scope.value),
      fetchGeoRules(scope.value),
    ])
    const antiList = asList(antiCc)
    const secondList = asList(second)
    const responseList = asList(response)
    const geoList = asList(geo)

    const rootAnti = antiList.find((r) => r.url === '/*') || antiList[0]
    const rootSecond = secondList.find((r) => r.url === '/*') || secondList[0]
    const root404 = responseList.find((r) => String(r.responseCode) === '404') || responseList[0]
    const rootGeo = geoList[0]

    intents.floodProtection =
      Boolean(rootAnti && String(rootAnti.status).toUpperCase() === 'ENABLE') ||
      Boolean(rootSecond && String(rootSecond.status).toUpperCase() === 'ENABLE')
    intents.scannerProtection = Boolean(root404 && String(root404.status).toUpperCase() === 'ENABLE')
    intents.blockHighRiskCountries = Boolean(rootGeo && String(rootGeo.status).toUpperCase() === 'ENABLE')
    intents.challengeBots = !rootAnti || rootAnti.action === 'Challenge' || rootAnti.action === '5-Second Shield'
    intents.blockStyle = behaviorToBlockStyle(rootAnti?.behavior || rootSecond?.behavior || root404?.behavior || 'Deny')
  } catch {
    // Keep last known intent state if lists fail (e.g. empty Off pack).
  }
}

const siteUpdatePayload = (site, wafId) => ({
  domain: site.domain,
  status: site.status,
  wafId: wafId ?? null,
  certificateStatus: site.certificateStatus,
  certificateExpiry: site.certificateExpiry || null,
  cacheRatio: site.cacheRatio,
  bandwidth: site.bandwidth,
  sslType: site.sslType,
  sslCert: site.sslCert || '',
  sslCertKey: '',
  serverIds: site.serverIds || [],
})

const ensureEditablePack = async () => {
  if (String(props.site?.wafRole || '').toLowerCase() !== 'predefined') {
    return props.site
  }
  const updated = await forkSiteWafRule(props.siteId)
  emit('updated', updated)
  return updated
}

const selectProfile = async (key) => {
  if (!props.site || busy.value || key === activeKey.value) return
  const card = profileCards.value.find((item) => item.key === key)
  if (!card?.wafRuleId) {
    notifyError(TITLE, 'That protection profile is not available yet.')
    return
  }
  busy.value = true
  try {
    const updated = await updateSite(props.siteId, siteUpdatePayload(props.site, card.wafRuleId))
    emit('updated', updated)
    showAdvanced.value = false
    notifySiteEdgeSync(TITLE, updated?.edgeSync, {
      fallbackSuccess: `Protection set to ${card.label}.`,
    })
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not change protection profile.')
  } finally {
    busy.value = false
  }
}

const selectCustom = async () => {
  if (!props.site || busy.value) return
  if (activeKey.value === PROTECTION_KEYS.CUSTOM) {
    showAdvanced.value = true
    return
  }
  busy.value = true
  try {
    const updated = await ensureEditablePack()
    showAdvanced.value = true
    advancedKey.value += 1
    notifySuccess(TITLE, 'Custom protection pack ready for this site.')
    emit('updated', updated)
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not create a custom pack.')
  } finally {
    busy.value = false
  }
}

const forkForAdvanced = async () => {
  if (busy.value) return
  busy.value = true
  try {
    const updated = await ensureEditablePack()
    advancedKey.value += 1
    notifySuccess(TITLE, 'Advanced rules unlocked for this site.')
    emit('updated', updated)
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not customize WAF for this site.')
  } finally {
    busy.value = false
  }
}

const toggleAdvanced = async () => {
  if (!showAdvanced.value && needsForkForAdvanced.value) {
    showAdvanced.value = true
    return
  }
  showAdvanced.value = !showAdvanced.value
}

const setStatus = (rule, enabled) => ({
  ...rule,
  status: enabled ? 'ENABLE' : 'DISABLE',
})

const applyIntents = async () => {
  busy.value = true
  try {
    await ensureEditablePack()
    const behavior = blockStyleToBehavior(intents.blockStyle)
    const [antiCc, second, response, geo] = await Promise.all([
      fetchAntiCcRules(scope.value),
      fetchSecondRules(scope.value),
      fetchResponseRules(scope.value),
      fetchGeoRules(scope.value),
    ])

    const updates = []
    for (const rule of asList(antiCc)) {
      const next = setStatus(
        {
          url: rule.url,
          method: rule.method,
          threshold: rule.threshold,
          window: rule.window,
          action: intents.challengeBots ? 'Challenge' : 'Return Code',
          behavior,
          status: rule.status,
        },
        intents.floodProtection,
      )
      updates.push(updateAntiCcRule(scope.value, rule.id, next))
    }
    for (const rule of asList(second)) {
      updates.push(
        updateSecondRule(
          scope.value,
          rule.id,
          setStatus(
            {
              url: rule.url,
              requestCount: rule.requestCount,
              burst: rule.burst,
              behavior,
              status: rule.status,
            },
            intents.floodProtection,
          ),
        ),
      )
    }
    for (const rule of asList(response)) {
      const isScanner = String(rule.responseCode) === '404' || String(rule.responseCode) === '401'
      updates.push(
        updateResponseRule(
          scope.value,
          rule.id,
          setStatus(
            {
              url: rule.url,
              responseCode: rule.responseCode,
              time: rule.time,
              responseCount: rule.responseCount,
              behavior,
              status: rule.status,
            },
            intents.scannerProtection && isScanner,
          ),
        ),
      )
    }

    const geoList = asList(geo)
    if (geoList.length) {
      for (const rule of geoList) {
        updates.push(
          updateGeoRule(
            scope.value,
            rule.id,
            setStatus(
              {
                country: rule.country || rule.countries,
                url: rule.url,
                behavior,
                operation: rule.operation || 'BLACK',
                status: rule.status,
              },
              intents.blockHighRiskCountries,
            ),
          ),
        )
      }
    } else if (intents.blockHighRiskCountries) {
      updates.push(
        createGeoRule(scope.value, {
          country: 'China, Russia, Iran, North Korea',
          url: '/*',
          behavior,
          operation: 'BLACK',
          status: 'ENABLE',
        }),
      )
    }

    await Promise.all(updates)
    notifySuccess(TITLE, 'Protection tuning saved.')
    await loadIntents()
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not update protection settings.')
    await loadIntents()
  } finally {
    busy.value = false
  }
}

const onToggle = async (key, value) => {
  intents[key] = value
  await applyIntents()
}

const onBlockStyle = async (styleId) => {
  if (intents.blockStyle === styleId) return
  intents.blockStyle = styleId
  await applyIntents()
}

const refresh = async () => {
  await Promise.all([loadProfiles(), loadStatus(), loadIntents()])
}

watch(
  () => [props.siteId, props.site?.wafId, props.site?.wafName],
  () => {
    void refresh()
  },
)

onMounted(() => {
  void refresh()
})

defineExpose({ refresh })
</script>

<style scoped>
.protect-panel {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  min-height: 0;
}

.protect-section-title {
  margin: 0 0 8px;
  font-size: 13px;
  font-weight: 650;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.protect-section-lead {
  margin: 0 0 12px;
  font-size: 13px;
  line-height: 1.45;
  color: var(--app-text-muted);
}

.protect-status {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}

.protect-status__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: 12px;
  background: color-mix(in srgb, var(--app-surface, #111) 88%, transparent);
}

.protect-status__label {
  font-size: 11px;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.protect-status__value {
  font-size: 1.35rem;
  font-weight: 650;
  color: var(--app-heading);
}

.protect-status__value--sm {
  font-size: 0.95rem;
  line-height: 1.35;
}

.protect-status__card--link {
  justify-content: center;
}

.protect-status__link {
  color: var(--dorian-viper-400, var(--app-accent));
  font-weight: 600;
  text-decoration: none;
}

.protect-status__link:hover {
  text-decoration: underline;
}

.protect-profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 10px;
}

.protect-profile {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 14px;
  text-align: left;
  border: 0.5px solid var(--app-border);
  border-radius: 12px;
  background: transparent;
  color: inherit;
  cursor: pointer;
}

.protect-profile:hover:not(:disabled) {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 45%, var(--app-border));
}

.protect-profile.is-active {
  border-color: var(--dorian-viper-400, var(--app-accent));
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 10%, transparent);
}

.protect-profile:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.protect-profile__label {
  font-size: 15px;
  font-weight: 650;
  color: var(--app-heading);
}

.protect-profile__promise {
  font-size: 12.5px;
  line-height: 1.4;
  color: var(--app-text-muted);
}

.protect-intent-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.protect-intent {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  padding: 10px 12px;
  border: 0.5px solid var(--app-border);
  border-radius: 10px;
}

.protect-intent strong {
  display: block;
  font-size: 13.5px;
  color: var(--app-heading);
}

.protect-intent small {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: var(--app-text-muted);
}

.protect-block-style {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 14px;
}

.protect-block-style__label {
  font-size: 12px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.protect-block-style__options {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.protect-chip {
  padding: 6px 12px;
  border: 0.5px solid var(--app-border);
  border-radius: 999px;
  background: transparent;
  color: var(--app-heading);
  font-size: 12.5px;
  cursor: pointer;
}

.protect-chip.is-active {
  border-color: var(--dorian-viper-400, var(--app-accent));
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 12%, transparent);
}

.protect-chip:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.protect-advanced__toggle {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  padding: 12px 14px;
  border: 0.5px dashed var(--app-border);
  border-radius: 12px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  text-align: left;
}

.protect-advanced__hint {
  font-size: 12px;
  color: var(--app-text-muted);
}

.protect-advanced__body {
  margin-top: 12px;
}

.protect-banner,
.protect-banner--warn {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border: 0.5px solid var(--app-border);
  border-radius: 12px;
  background: color-mix(in srgb, var(--app-surface, #111) 90%, transparent);
}

.protect-banner--warn {
  color: var(--dorian-warn, #c9a24a);
}

.protect-banner p {
  margin: 0;
  font-size: 13px;
  line-height: 1.45;
  color: var(--app-text-muted);
}

@media (max-width: 720px) {
  .protect-status {
    grid-template-columns: 1fr;
  }
}
</style>
