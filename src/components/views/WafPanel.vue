<template>
  <div v-if="group" class="waf-group">
    <div class="waf-group__bar">
      <div class="segment-toggle" role="tablist" :aria-label="`${groupLabel} rule types`">
        <button
          v-for="item in groupItems"
          :key="item.id"
          type="button"
          class="segment-btn"
          role="tab"
          :class="{ active: activeWafItem === item.id }"
          :aria-selected="activeWafItem === item.id ? 'true' : 'false'"
          @click="activeWafItem = item.id"
        >
          {{ item.label }}
        </button>
      </div>
      <p class="waf-group__hint">{{ activeWafHint }}</p>
    </div>
    <component :is="activePanel" v-bind="activePanelProps" />
  </div>

  <div v-else class="cfg-subpanel" :class="{ 'cfg-subpanel--embedded': embedded }">
    <header v-if="!embedded" class="cfg-subpanel__intro cfg-head">
      <div class="cfg-head__copy">
        <span class="cfg-head__icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /><path d="M9 12l2 2 4-4" /></svg>
        </span>
        <div>
          <p class="cfg-subpanel__kicker cfg-head__kicker">Security</p>
          <h4>WAF protection</h4>
          <p class="cfg-head__desc">Pick a rule category to allow, block, or rate-limit traffic for this site.</p>
        </div>
      </div>
    </header>

    <div class="cfg-subpanel__body">
      <nav class="cfg-subnav" aria-label="WAF sections">
        <div v-for="group in wafGroups" :key="group.id" class="cfg-subnav__group">
          <p class="cfg-subnav__group-label">{{ group.label }}</p>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            class="cfg-subnav__item"
            :class="{ active: activeWafItem === item.id }"
            @click="activeWafItem = item.id"
          >
            <span class="cfg-subnav__item-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <template v-if="item.id === 'whitelist'"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /><path d="M9 12l2 2 4-4" /></template>
                <template v-else-if="item.id === 'blacklist'"><circle cx="12" cy="12" r="8" /><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" /></template>
                <template v-else-if="item.id === 'ip-repulation'"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l2.5 1.5" /></template>
                <template v-else-if="item.id === 'geo-locations'"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></template>
                <template v-else-if="item.id === 'anti-cc'"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" /></template>
                <template v-else-if="item.id === 'interval-freq-limit'"><circle cx="12" cy="12" r="8" /><path d="M12 8v4l3 2" /></template>
                <template v-else-if="item.id === 'second-freq-limit'"><path d="M4 19V5M8 17V9M12 17v-5M16 17V7M20 17v-3" /></template>
                <template v-else-if="item.id === 'response-freq'"><path d="M4 19V5M4 19h16M8 15l3-4 2 2 4-6" /></template>
                <template v-else-if="item.id === 'anti-header-setting'"><path d="M4 7h16M4 12h10M4 17h7" /></template>
                <template v-else-if="item.id === 'user-agent'"><circle cx="12" cy="8" r="3.5" /><path d="M5 19c1.8-3.2 4.2-4.8 7-4.8S16.2 15.8 19 19" /></template>
                <template v-else><rect x="4" y="4" width="16" height="16" rx="3" /><path d="M8 12h8M12 8v8" /></template>
              </svg>
            </span>
            <span class="cfg-subnav__item-copy">
              <span class="cfg-subnav__item-label">{{ item.label }}</span>
              <span class="cfg-subnav__item-hint">{{ item.hint }}</span>
            </span>
          </button>
        </div>
      </nav>

      <div class="cfg-subpanel__content">
        <WafWhitelistPanel v-if="activeWafItem === 'whitelist'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafBlacklistPanel v-else-if="activeWafItem === 'blacklist'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafIpRepulationPanel v-else-if="activeWafItem === 'ip-repulation'" />
        <WafGeoLocationPanel v-else-if="activeWafItem === 'geo-locations'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafAntiCcPanel v-else-if="activeWafItem === 'anti-cc'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafAntiHeaderSettingPanel v-else-if="activeWafItem === 'anti-header-setting'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafIntervalFreqLimitPanel v-else-if="activeWafItem === 'interval-freq-limit'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafSecondFreqLimitPanel v-else-if="activeWafItem === 'second-freq-limit'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafResponseFreqPanel v-else-if="activeWafItem === 'response-freq'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <WafUserAgentPanel v-else-if="activeWafItem === 'user-agent'" :site-id="siteId" :waf-rule-id="wafRuleId" />
        <div v-else class="cfg-subpanel__empty">
          <h4>{{ activeWafLabel }}</h4>
          <p>Configure this WAF section next.</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import WafWhitelistPanel from './WafWhitelistPanel.vue'
import WafBlacklistPanel from './WafBlacklistPanel.vue'
import WafGeoLocationPanel from './WafGeoLocationPanel.vue'
import WafAntiCcPanel from './WafAntiCcPanel.vue'
import WafAntiHeaderSettingPanel from './WafAntiHeaderSettingPanel.vue'
import WafIntervalFreqLimitPanel from './WafIntervalFreqLimitPanel.vue'
import WafSecondFreqLimitPanel from './WafSecondFreqLimitPanel.vue'
import WafResponseFreqPanel from './WafResponseFreqPanel.vue'
import WafUserAgentPanel from './WafUserAgentPanel.vue'
import WafIpRepulationPanel from './WafIpRepulationPanel.vue'

const props = defineProps({
  siteId: {
    type: [Number, String],
    default: null,
  },
  wafRuleId: {
    type: [Number, String],
    default: null,
  },
  embedded: {
    type: Boolean,
    default: false,
  },
  // When set ('access' | 'rate' | 'request'), render only that group's rule
  // types as tabs with no side navigation — the parent owns the navigation.
  group: {
    type: String,
    default: '',
  },
})

const wafGroups = [
  {
    id: 'access',
    label: 'Access control',
    items: [
      { id: 'whitelist', label: 'Whitelist', hint: 'Allow trusted sources' },
      { id: 'blacklist', label: 'Blacklist', hint: 'Block known threats' },
      { id: 'ip-repulation', label: 'IP reputation', hint: 'Preview · not enforced yet' },
      { id: 'geo-locations', label: 'GEO locations', hint: 'Country allow / deny' },
    ],
  },
  {
    id: 'rate',
    label: 'Rate limits',
    items: [
      { id: 'anti-cc', label: 'Anti CC', hint: 'Challenge floods' },
      { id: 'interval-freq-limit', label: 'Interval limit', hint: 'Windowed request caps' },
      { id: 'second-freq-limit', label: 'Per-second limit', hint: 'Burst protection' },
      { id: 'response-freq', label: 'Response freq', hint: 'Throttle by response' },
    ],
  },
  {
    id: 'request',
    label: 'Request filters',
    items: [
      { id: 'anti-header-setting', label: 'Anti header', hint: 'Header anomalies' },
      { id: 'user-agent', label: 'User agent', hint: 'UA allow / deny' },
    ],
  },
]

const wafItems = wafGroups.flatMap((group) => group.items)

const activeGroup = computed(() => wafGroups.find((entry) => entry.id === props.group) || null)
const groupItems = computed(() => activeGroup.value?.items || [])
const groupLabel = computed(() => activeGroup.value?.label || 'WAF')

const activeWafItem = ref((groupItems.value[0] || wafItems[0]).id)

watch(
  () => props.group,
  () => {
    if (groupItems.value.length) activeWafItem.value = groupItems.value[0].id
  },
)

const activeWafLabel = computed(() => {
  const item = wafItems.find((entry) => entry.id === activeWafItem.value)
  return item ? item.label : 'WAF'
})

const activeWafHint = computed(
  () => wafItems.find((entry) => entry.id === activeWafItem.value)?.hint || '',
)

const wafPanels = {
  whitelist: WafWhitelistPanel,
  blacklist: WafBlacklistPanel,
  'ip-repulation': WafIpRepulationPanel,
  'geo-locations': WafGeoLocationPanel,
  'anti-cc': WafAntiCcPanel,
  'anti-header-setting': WafAntiHeaderSettingPanel,
  'interval-freq-limit': WafIntervalFreqLimitPanel,
  'second-freq-limit': WafSecondFreqLimitPanel,
  'response-freq': WafResponseFreqPanel,
  'user-agent': WafUserAgentPanel,
}

const activePanel = computed(() => wafPanels[activeWafItem.value] || WafWhitelistPanel)
const activePanelProps = computed(() =>
  activeWafItem.value === 'ip-repulation' ? {} : { siteId: props.siteId, wafRuleId: props.wafRuleId },
)
</script>

<style scoped>
.waf-group {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.waf-group__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
}

.waf-group .segment-btn {
  font-family: inherit;
  cursor: pointer;
}

.waf-group__hint {
  margin: 0;
  font-size: 12.5px;
  color: var(--app-text-muted);
}

.cfg-subpanel {
  --cfg-radius: 8px;
  display: flex;
  flex-direction: column;
  gap: 0;
  min-height: 420px;
}

.cfg-subpanel__intro {
  padding: 0 0 14px;
  border-bottom: 1px solid var(--app-border);
  margin-bottom: 14px;
}

.cfg-subpanel__kicker {
  margin: 0 0 3px;
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dorian-viper-400, var(--app-accent));
}

.cfg-subpanel__intro h4 {
  margin: 0 0 4px;
  font-size: 1.15rem;
  font-weight: 650;
  letter-spacing: -0.02em;
  color: var(--app-heading);
}

.cfg-subpanel__intro p:last-child {
  margin: 0;
  font-size: 13px;
  color: var(--app-text-muted);
  line-height: 1.45;
}

.cfg-subpanel__body {
  display: grid;
  grid-template-columns: minmax(200px, 240px) minmax(0, 1fr);
  gap: 14px;
  min-height: 360px;
}

.cfg-subnav {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 4px 2px 4px 0;
  border-right: 1px solid var(--app-border);
  max-height: 640px;
  overflow: auto;
}

.cfg-subnav__group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.cfg-subnav__group-label {
  margin: 0 0 2px;
  padding: 0 10px;
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.cfg-subnav__item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1px;
  width: 100%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--app-text);
  text-align: left;
  padding: 8px 10px;
  border-radius: var(--cfg-radius);
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.cfg-subnav__item:hover:not(.active) {
  background: color-mix(in srgb, var(--app-accent) 5%, transparent);
  border-color: color-mix(in srgb, var(--app-accent) 25%, transparent);
}

.cfg-subnav__item.active {
  background: rgba(46, 158, 108, 0.1);
  border-color: rgba(46, 158, 108, 0.35);
  box-shadow: inset 2px 0 0 var(--dorian-viper-500, var(--app-accent));
}

.cfg-subnav__item-label {
  font-size: 13px;
  font-weight: 650;
  color: var(--app-heading);
}

.cfg-subnav__item.active .cfg-subnav__item-label {
  color: var(--dorian-viper-400, var(--app-accent));
}

.cfg-subnav__item-hint {
  font-size: 11.5px;
  color: var(--app-text-muted);
  line-height: 1.3;
}

.cfg-subpanel__content {
  min-width: 0;
  padding: 2px 0 0;
}

.cfg-subpanel__empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  min-height: 280px;
  padding: 32px 16px;
  border: 1px dashed var(--app-border);
  border-radius: var(--cfg-radius);
  color: var(--app-text-muted);
}

.cfg-subpanel__empty h4 {
  margin: 0 0 6px;
  color: var(--app-heading);
  font-size: 1rem;
}

.cfg-subpanel__empty p {
  margin: 0;
  font-size: 13px;
}

.cfg-subpanel--embedded {
  min-height: 0;
  height: 100%;
}

.cfg-subpanel--embedded .cfg-subpanel__body {
  height: 100%;
  min-height: 0;
  grid-template-columns: 196px minmax(0, 1fr);
  gap: 12px;
}

.cfg-subpanel--embedded .cfg-subnav {
  max-height: none;
  gap: 10px;
  overflow: auto;
}

.cfg-subpanel--embedded .cfg-subnav__item {
  padding: 6px 8px;
}

.cfg-subpanel--embedded .cfg-subpanel__content {
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.cfg-subpanel--embedded .cfg-subpanel__content > * {
  flex: 1;
  min-height: 0;
}

.cfg-subpanel--embedded :deep(.waf-table-wrapper) {
  max-height: none;
}

@media (max-width: 900px) {
  .cfg-subpanel__body {
    grid-template-columns: 1fr;
  }

  .cfg-subnav {
    border-right: none;
    border-bottom: 1px solid var(--app-border);
    padding-bottom: 12px;
    max-height: none;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 10px;
  }

  .cfg-subnav__group {
    flex: 1 1 180px;
  }

  .cfg-subpanel--embedded .cfg-subpanel__body {
    grid-template-columns: 168px minmax(0, 1fr);
  }

  .cfg-subpanel--embedded .cfg-subnav {
    flex-direction: column;
    flex-wrap: nowrap;
    border-right: 1px solid var(--app-border);
    border-bottom: none;
    padding-bottom: 0;
  }

  .cfg-subpanel--embedded .cfg-subnav__group {
    flex: none;
  }
}
</style>
