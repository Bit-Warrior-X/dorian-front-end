<template>
  <div ref="rootRef" class="cfg-subpanel protect">
    <header class="cfg-head">
      <div class="cfg-head__copy">
        <span class="cfg-head__icon" aria-hidden="true">
          <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /><path d="M9 12l2 2 4-4" /></svg>
        </span>
        <div>
          <h4>WAF and Proxy Shield</h4>
          <p class="cfg-head__desc">
            Two layers guard this site. WAF rules filter requests; Proxy Shield stops abusive clients at the edge.
          </p>
        </div>
      </div>
      <div class="protect-head__actions">
        <span v-if="busy || shieldBusy" class="protect-saving" role="status">Saving…</span>
        <RouterLink
          class="cfg-btn cfg-btn--sm"
          :to="{ name: 'firewall-analytics', query: siteId ? { siteId: String(siteId) } : {} }"
        >
          Firewall analytics
        </RouterLink>
        <RouterLink
          class="cfg-btn cfg-btn--sm"
          :to="{ name: 'shield-analytics', query: siteId ? { siteId: String(siteId) } : {} }"
        >
          Shield activity
        </RouterLink>
      </div>
    </header>

    <div class="cfg-subpanel__body">
      <nav class="cfg-subnav" aria-label="Protect sections">
        <div v-for="group in navGroups" :key="group.id" class="cfg-subnav__group">
          <p class="cfg-subnav__group-label protect-nav__label">
            <span>{{ group.label }}</span>
            <span v-if="group.state" class="protect-nav__state" :class="`is-${group.tone}`">{{ group.state }}</span>
          </p>
          <button
            v-for="item in group.items"
            :key="item.id"
            type="button"
            class="cfg-subnav__item"
            :class="{ active: activeItem === item.id }"
            :aria-current="activeItem === item.id ? 'page' : undefined"
            @click="activeItem = item.id"
          >
            <span class="cfg-subnav__item-icon" aria-hidden="true">
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <template v-if="item.id === 'overview'"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5" /><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5" /><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5" /></template>
                <template v-else-if="item.id === 'test-request'"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /><path d="M9 11h4M11 9v4" /></template>
                <template v-else-if="item.id === 'waf-level'"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /><path d="M9 12l2 2 4-4" /></template>
                <template v-else-if="item.id === 'waf-access'"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></template>
                <template v-else-if="item.id === 'waf-rate'"><path d="M13 3L5 13.5h6L10 21l8-10.5h-6L13 3z" /></template>
                <template v-else-if="item.id === 'waf-request'"><path d="M4 5h16l-6 7.5V19l-4-2v-4.5L4 5z" /></template>
                <template v-else-if="item.id === 'shield-setup'"><path d="M4 7h8M18 7h2M4 17h2M12 17h8" /><circle cx="15" cy="7" r="2.5" /><circle cx="9" cy="17" r="2.5" /></template>
                <template v-else-if="item.id === 'shield-protection'"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /></template>
                <template v-else-if="item.id === 'shield-access' || item.id === 'shield-gate'"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></template>
                <template v-else-if="item.id === 'shield-sharing'"><path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 13a5 5 0 0 0-4.5 2.7M8 13a5 5 0 0 1 4.5-2.7" /></template>
                <template v-else><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 10l2.5 2L8 14M13 14h3" /></template>
              </svg>
            </span>
            <span class="cfg-subnav__item-copy">
              <span class="cfg-subnav__item-label">{{ item.label }}</span>
              <span class="cfg-subnav__item-hint">{{ item.hint }}</span>
            </span>
          </button>
        </div>
      </nav>

      <div class="cfg-subpanel__content protect-content">
        <div v-if="statusError" class="protect-banner protect-banner--warn" role="alert">{{ statusError }}</div>

        <!-- Overview ---------------------------------------------------- -->
        <div v-if="activeItem === 'overview'" class="protect-page">
          <div class="cfg-metrics" aria-label="Security activity in the last 24 hours">
            <article class="cfg-metric">
              <span class="cfg-metric__label">Blocked · 24h</span>
              <strong class="cfg-metric__value num">{{ formatCount(blockedTotal + shieldRefusedTotal) }}</strong>
              <span class="cfg-metric__hint">WAF {{ formatCount(blockedTotal) }} · Shield {{ formatCount(shieldRefusedTotal) }}</span>
            </article>
            <article class="cfg-metric">
              <span class="cfg-metric__label">Top reason</span>
              <strong class="cfg-metric__value cfg-metric__value--sm">{{ topReason.label }}</strong>
              <span class="cfg-metric__hint">{{ topReason.hint }}</span>
            </article>
            <article class="cfg-metric" :class="{ 'cfg-metric--idle': activeTone === 'off' }">
              <span class="cfg-metric__label">WAF level</span>
              <strong class="cfg-metric__value cfg-metric__value--sm">{{ wafLevelShort }}</strong>
              <span class="cfg-metric__hint">{{ wafMetricHint }}</span>
            </article>
            <article class="cfg-metric" :class="{ 'cfg-metric--idle': shieldTone === 'off', 'cfg-metric--warn': shieldTone === 'warn' }">
              <span class="cfg-metric__label">Proxy Shield</span>
              <strong class="cfg-metric__value cfg-metric__value--sm">{{ shieldStatusLabel }}</strong>
              <span class="cfg-metric__hint">{{ shieldMetricHint }}</span>
            </article>
          </div>

          <div class="cfg-sections">
            <section class="cfg-section" aria-labelledby="protect-ov-waf">
              <div class="cfg-section__head">
                <div>
                  <h3 id="protect-ov-waf">
                    WAF
                    <span class="cfg-pill" :class="pillClass(activeTone)">{{ wafLevelShort }}</span>
                  </h3>
                  <p>{{ wafSummaryHint }}</p>
                </div>
                <button class="cfg-btn" type="button" @click="activeItem = 'waf-level'">Configure</button>
              </div>
              <div class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Security level</span>
                  <span class="cfg-detail__value">{{ wafLevelShort }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Rule pack</span>
                  <span class="cfg-detail__value">{{ displayRuleSetName(site?.wafName) || 'Not assigned' }}</span>
                </div>
                <div v-for="item in intentItems" :key="item.key" class="cfg-detail">
                  <span class="cfg-detail__label">{{ item.short }}</span>
                  <span class="cfg-detail__value protect-state" :class="{ 'is-on': wafIntentOn(item) }">
                    {{ wafIntentOn(item) ? 'On' : 'Off' }}
                  </span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Block action</span>
                  <span class="cfg-detail__value">{{ activeKey === PROTECTION_KEYS.OFF ? '—' : blockStyleLabel }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Blocked (24h)</span>
                  <span class="cfg-detail__value">
                    <RouterLink
                      class="cfg-detail__link"
                      :to="{ name: 'firewall-analytics', query: siteId ? { siteId: String(siteId) } : {} }"
                    >
                      {{ formatCount(blockedTotal) }}
                    </RouterLink>
                  </span>
                </div>
              </div>
            </section>

            <section class="cfg-section" aria-labelledby="protect-ov-shield">
              <div class="cfg-section__head">
                <div>
                  <h3 id="protect-ov-shield">
                    Proxy Shield
                    <span class="cfg-pill" :class="pillClass(shieldTone)">{{ shieldStatusLabel }}</span>
                  </h3>
                  <p :class="{ 'protect-warn': shieldTone === 'warn' || (shieldSettings && !shieldEdges.length) }">
                    {{ shieldSummaryHint }}
                  </p>
                </div>
                <button class="cfg-btn" type="button" @click="activeItem = 'shield-setup'">Configure</button>
              </div>
              <p v-if="!shieldSettings" class="protect-muted">{{ shieldError || 'Loading Shield…' }}</p>
              <div v-else class="cfg-detail-grid">
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Add-on</span>
                  <span class="cfg-detail__value">{{ shieldAddonLabel(shieldSettings) }}</span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Edges</span>
                  <span class="cfg-detail__value" :class="{ 'protect-warn': !shieldEdges.length }">{{ shieldEdgesLabel }}</span>
                </div>
                <div v-for="item in summaryShieldIntents" :key="item.key" class="cfg-detail">
                  <span class="cfg-detail__label">{{ item.short }}</span>
                  <span class="cfg-detail__value protect-state" :class="{ 'is-on': item.isOn(shieldSettings) }">
                    {{ item.isOn(shieldSettings) ? 'On' : 'Off' }}
                  </span>
                </div>
                <div class="cfg-detail">
                  <span class="cfg-detail__label">Refused (24h)</span>
                  <span class="cfg-detail__value">
                    <RouterLink
                      class="cfg-detail__link"
                      :to="{ name: 'shield-analytics', query: siteId ? { siteId: String(siteId) } : {} }"
                    >
                      {{ formatCount(shieldRefusedTotal) }}
                    </RouterLink>
                  </span>
                </div>
              </div>
            </section>

            <section class="cfg-section cfg-section--wide" aria-labelledby="protect-ov-tasks">
              <div class="cfg-section__head">
                <div>
                  <h3 id="protect-ov-tasks">Common tasks</h3>
                  <p>Jump straight to the setting you need.</p>
                </div>
              </div>
              <div class="protect-tasks">
                <button
                  v-for="task in commonTasks"
                  :key="task.label"
                  type="button"
                  class="protect-task"
                  @click="activeItem = task.to"
                >
                  <span class="protect-task__copy">
                    <strong>{{ task.label }}</strong>
                    <small>{{ task.where }}</small>
                  </span>
                  <svg class="protect-task__arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 6 15 12 9 18" /></svg>
                </button>
              </div>
            </section>
          </div>
        </div>

        <!-- Test request ------------------------------------------------ -->
        <div v-else-if="activeItem === 'test-request'" class="protect-page">
          <div class="cfg-sections protect-test">
            <section class="cfg-section cfg-section--wide" aria-labelledby="protect-test-title">
              <div class="cfg-section__head">
                <div>
                  <h3 id="protect-test-title" class="info-hint-heading">
                    <span>Test request</span>
                    <InfoHint wide :text="TEST_REQUEST_HELP" aria-label="Test request help" />
                  </h3>
                  <p>Simulate a client request against this site’s WAF and Proxy Shield rules.</p>
                </div>
              </div>

              <form class="protect-test-form" @submit.prevent="runProtectionTest">
                <div class="protect-test-block">
                  <h4>Request</h4>
                  <div class="protect-test-grid">
                    <label class="protect-test-field protect-test-field--full">
                      <span class="info-hint-heading">
                        <span>URL path</span>
                        <InfoHint wide :text="TEST_PATH_HELP" aria-label="URL path help" />
                      </span>
                      <input v-model="testForm.path" type="text" class="protect-test-input" placeholder="/api/v1/health?x=1" autocomplete="off" spellcheck="false" />
                    </label>
                    <label class="protect-test-field">
                      <span>Method</span>
                      <select v-model="testForm.method" class="protect-test-input">
                        <option v-for="m in testMethods" :key="m" :value="m">{{ m }}</option>
                      </select>
                    </label>
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Client IP</span>
                        <InfoHint wide :text="TEST_IP_HELP" aria-label="Client IP help" />
                      </span>
                      <input v-model="testForm.ip" type="text" class="protect-test-input" placeholder="203.0.113.10" autocomplete="off" spellcheck="false" />
                    </label>
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Country</span>
                        <InfoHint wide :text="TEST_COUNTRY_HELP" aria-label="Country help" />
                      </span>
                      <input v-model="testForm.country" type="text" class="protect-test-input" placeholder="CN" maxlength="2" autocomplete="off" spellcheck="false" />
                    </label>
                  </div>
                </div>

                <div class="protect-test-block">
                  <h4>Headers</h4>
                  <div class="protect-test-grid">
                    <label class="protect-test-field protect-test-field--full">
                      <span class="info-hint-heading">
                        <span>User-Agent</span>
                        <InfoHint wide :text="TEST_UA_HELP" aria-label="User-Agent help" />
                      </span>
                      <input v-model="testForm.userAgent" type="text" class="protect-test-input" placeholder="curl/8.0 or (empty)" autocomplete="off" spellcheck="false" />
                    </label>
                    <label class="protect-test-field protect-test-field--full">
                      <span class="info-hint-heading">
                        <span>Referrer</span>
                        <InfoHint wide :text="TEST_REFERRER_HELP" aria-label="Referrer help" />
                      </span>
                      <input v-model="testForm.referrer" type="text" class="protect-test-input" placeholder="https://evil.example/" autocomplete="off" spellcheck="false" />
                    </label>
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Origin</span>
                        <InfoHint wide :text="TEST_ORIGIN_HELP" aria-label="Origin help" />
                      </span>
                      <input v-model="testForm.origin" type="text" class="protect-test-input" placeholder="https://app.example" autocomplete="off" spellcheck="false" />
                    </label>
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Cookie</span>
                        <InfoHint wide :text="TEST_COOKIE_HELP" aria-label="Cookie help" />
                      </span>
                      <input v-model="testForm.cookie" type="text" class="protect-test-input" placeholder="session=…" autocomplete="off" spellcheck="false" />
                    </label>
                  </div>
                </div>

                <div class="protect-test-block">
                  <h4>Volume &amp; responses</h4>
                  <div class="protect-test-grid protect-test-grid--3">
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Requests</span>
                        <InfoHint wide :text="TEST_REQUESTS_HELP" aria-label="Requests help" />
                      </span>
                      <input v-model.number="testForm.requestCount" type="number" min="0" class="protect-test-input" />
                    </label>
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Window (s)</span>
                        <InfoHint wide :text="TEST_WINDOW_HELP" aria-label="Window help" />
                      </span>
                      <input v-model.number="testForm.windowSeconds" type="number" min="1" class="protect-test-input" />
                    </label>
                    <label class="protect-test-field">
                      <span class="info-hint-heading">
                        <span>Response code</span>
                        <InfoHint wide :text="TEST_RESPONSE_HELP" aria-label="Response code help" />
                      </span>
                      <input v-model="testForm.responseCode" type="text" class="protect-test-input" placeholder="404 or not 200" autocomplete="off" spellcheck="false" />
                    </label>
                  </div>
                </div>

                <p v-if="testError" class="protect-banner protect-banner--warn" role="alert">{{ testError }}</p>

                <div class="protect-test-actions">
                  <button type="submit" class="cfg-btn cfg-btn--primary" :disabled="testBusy || !testForm.path.trim()">
                    {{ testBusy ? 'Checking…' : 'Check protection' }}
                  </button>
                </div>
              </form>
            </section>
          </div>

          <Teleport to="body">
            <div
              v-modal="closeTestResult"
              v-if="testResultOpen && testResult"
              class="protect-test-overlay"
              @click.self="closeTestResult"
            >
              <div
                class="protect-test-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="protect-test-result-title"
                @click.stop
              >
                <div class="protect-test-dialog__head">
                  <div>
                    <h3 id="protect-test-result-title">Protection check</h3>
                    <code>{{ testResult.input?.method || 'GET' }} {{ testResult.input?.path || '/' }}</code>
                  </div>
                  <button type="button" class="protect-test-close" aria-label="Close" @click="closeTestResult">✕</button>
                </div>

                <div class="protect-test-dialog__body">
                  <div class="protect-test-hero" :class="`is-${testDisplayVerdict}`">
                    <span class="protect-test-hero__status">{{ testVerdictLabel }}</span>
                    <p>{{ testVerdictHeadline }}</p>
                  </div>

                  <div class="protect-test-layers-mini">
                    <div
                      v-for="layer in testLayerAnalyses"
                      :key="layer.id"
                      class="protect-test-layer-mini"
                      :class="`is-${layer.displayVerdict}`"
                    >
                      <span class="protect-test-layer-mini__name">{{ layer.title }}</span>
                      <span class="protect-test-layer-mini__status">{{ layer.status }}</span>
                    </div>
                  </div>

                  <section v-if="testBlockSuggestions.length" class="protect-test-why" aria-label="Why blocked">
                    <header>
                      <h4>Why this was blocked</h4>
                      <p>{{ testBlockSuggestions.length }} matching rule{{ testBlockSuggestions.length === 1 ? '' : 's' }}</p>
                    </header>
                    <article
                      v-for="(item, idx) in testBlockSuggestions"
                      :key="`why-${idx}`"
                      class="protect-test-why-card"
                    >
                      <strong>{{ item.title }}</strong>
                      <dl>
                        <div>
                          <dt>Cause</dt>
                          <dd>{{ item.reason }}</dd>
                        </div>
                        <div v-if="item.suggest">
                          <dt>Fix</dt>
                          <dd>{{ item.suggest }}</dd>
                        </div>
                      </dl>
                    </article>
                  </section>

                  <section
                    v-else-if="testPassBlockOptions.length"
                    class="protect-test-why protect-test-why--pass"
                    aria-label="How to block"
                  >
                    <header>
                      <h4>How to block this request</h4>
                      <p>{{ testPassBlockOptions.length }} option{{ testPassBlockOptions.length === 1 ? '' : 's' }}</p>
                    </header>
                    <article
                      v-for="(item, idx) in testPassBlockOptions"
                      :key="`pass-block-${idx}`"
                      class="protect-test-why-card protect-test-why-card--pass"
                    >
                      <div class="protect-test-why-card__top">
                        <strong>{{ item.title }}</strong>
                        <button
                          v-if="item.to"
                          type="button"
                          class="cfg-btn cfg-btn--sm"
                          @click="openTestBlockOption(item)"
                        >
                          {{ item.cta || 'Open' }}
                        </button>
                      </div>
                      <dl>
                        <div>
                          <dt>Do</dt>
                          <dd>{{ item.action }}</dd>
                        </div>
                        <div v-if="item.how">
                          <dt>Where</dt>
                          <dd>{{ item.how }}</dd>
                        </div>
                      </dl>
                    </article>
                  </section>

                  <div class="protect-test-details-panel">
                    <button
                      type="button"
                      class="protect-test-details-toggle"
                      :aria-expanded="testDetailsOpen ? 'true' : 'false'"
                      @click="testDetailsOpen = !testDetailsOpen"
                    >
                      <span>{{ testDetailsOpen ? 'Hide details' : 'Show details' }}</span>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <polyline :points="testDetailsOpen ? '6 15 12 9 18 15' : '6 9 12 15 18 9'" />
                      </svg>
                    </button>

                    <div v-if="testDetailsOpen" class="protect-test-details">
                      <div class="protect-test-context">
                        <div><span>IP</span><strong>{{ testResult.input?.ip || '—' }}</strong></div>
                        <div><span>Country</span><strong>{{ testResult.input?.country || '—' }}</strong></div>
                        <div><span>User-Agent</span><strong>{{ testResult.input?.userAgent || '—' }}</strong></div>
                        <div><span>Referrer</span><strong>{{ testResult.input?.referrer || '—' }}</strong></div>
                        <div><span>Volume</span><strong>{{ testResult.input?.requestCount || 0 }} / {{ testResult.input?.windowSeconds || 0 }}s</strong></div>
                        <div><span>Response</span><strong>{{ testResult.input?.responseCode || '—' }}</strong></div>
                      </div>

                      <div v-if="testBlockingMatches.length" class="protect-test-group">
                        <h5>Blocking rules</h5>
                        <ul class="protect-test-matches">
                          <li v-for="(m, idx) in testBlockingMatches" :key="`block-${m.layer}-${m.id || idx}`">
                            <span class="protect-test-outcome is-block">block</span>
                            <div>
                              <strong>
                                {{ m.layerLabel }} · {{ formatMatchGroup(m.group) }}
                                <template v-if="m.name"> · {{ m.name }}</template>
                              </strong>
                              <small>{{ m.detail }}</small>
                              <small v-if="m.pattern" class="protect-test-meta">Pattern: {{ m.pattern }}</small>
                            </div>
                          </li>
                        </ul>
                      </div>

                      <div v-if="testReviewMatches.length" class="protect-test-group">
                        <h5>Related rules</h5>
                        <ul class="protect-test-matches">
                          <li v-for="(m, idx) in testReviewMatches" :key="`review-${m.layer}-${m.id || idx}`">
                            <span class="protect-test-outcome is-conditional">review</span>
                            <div>
                              <strong>
                                {{ m.layerLabel }} · {{ formatMatchGroup(m.group) }}
                                <template v-if="m.name"> · {{ m.name }}</template>
                              </strong>
                              <small>{{ m.detail }}</small>
                            </div>
                          </li>
                        </ul>
                      </div>

                      <div v-if="testResult.notes?.length" class="protect-test-notes-box">
                        <h5>Notes</h5>
                        <ul>
                          <li v-for="note in testResult.notes" :key="note">{{ note }}</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="protect-test-dialog__foot">
                  <button type="button" class="cfg-btn" @click="closeTestResult">Close</button>
                  <button type="button" class="cfg-btn cfg-btn--primary" :disabled="testBusy" @click="runProtectionTest">
                    {{ testBusy ? 'Checking…' : 'Check again' }}
                  </button>
                </div>
              </div>
            </div>
          </Teleport>
        </div>

        <!-- WAF · Security level ---------------------------------------- -->
        <div v-else-if="activeItem === 'waf-level'" class="protect-page">
          <div class="cfg-sections">
            <section class="cfg-section" aria-labelledby="protect-level-title">
              <div class="cfg-section__head">
                <div>
                  <h3 id="protect-level-title" class="info-hint-heading">
                    <span>Security level</span>
                    <InfoHint
                      wide
                      :text="SECURITY_LEVEL_HELP"
                      aria-label="Security level help"
                    />
                  </h3>
                  <p>Pick how strictly the WAF filters requests to this site.</p>
                </div>
                <span class="cfg-pill" :class="pillClass(activeTone)">{{ wafLevelShort }}</span>
              </div>
              <div class="protect-options" role="radiogroup" aria-label="WAF security level">
                <button
                  v-for="item in profileCards"
                  :key="item.key"
                  type="button"
                  class="protect-option"
                  :class="{ 'is-active': activeKey === item.key }"
                  role="radio"
                  :aria-checked="activeKey === item.key ? 'true' : 'false'"
                  :disabled="busy || !item.wafRuleId"
                  @click="selectProfile(item.key)"
                >
                  <span class="protect-option__radio" aria-hidden="true"></span>
                  <span class="protect-option__copy">
                    <strong>{{ item.label }}</strong>
                    <small>{{ item.promise }}</small>
                  </span>
                  <span v-if="item.key === PROTECTION_KEYS.STANDARD" class="protect-option__tag">Recommended</span>
                </button>
                <button
                  type="button"
                  class="protect-option"
                  :class="{ 'is-active': activeKey === PROTECTION_KEYS.CUSTOM }"
                  role="radio"
                  :aria-checked="activeKey === PROTECTION_KEYS.CUSTOM ? 'true' : 'false'"
                  :disabled="busy"
                  @click="selectCustom"
                >
                  <span class="protect-option__radio" aria-hidden="true"></span>
                  <span class="protect-option__copy">
                    <strong>Custom</strong>
                    <small>{{ customLevelHint }}</small>
                  </span>
                  <span class="protect-option__tag protect-option__tag--plain">Edit rules</span>
                </button>
              </div>
            </section>

            <section class="cfg-section" aria-labelledby="protect-quick-title">
              <div class="cfg-section__head">
                <div>
                  <h3 id="protect-quick-title" class="info-hint-heading">
                    <span>Quick settings</span>
                    <InfoHint
                      wide
                      :text="QUICK_SETTINGS_HELP"
                      aria-label="Quick settings help"
                    />
                  </h3>
                  <p>
                    {{
                      activeKey === PROTECTION_KEYS.OFF
                        ? 'Choose a security level first to turn these on.'
                        : 'Common adjustments on top of the level. Changes save instantly.'
                    }}
                  </p>
                </div>
              </div>
              <div class="protect-toggles" :class="{ 'is-disabled': activeKey === PROTECTION_KEYS.OFF }">
                <div
                  v-for="item in intentItems"
                  :key="item.key"
                  class="protect-toggle"
                  :class="{ 'is-on': wafIntentOn(item), 'is-locked': isIntentDisabled(item) }"
                >
                  <div class="protect-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>{{ item.title }}</span>
                      <InfoHint wide :text="item.help" :aria-label="`${item.title} help`" />
                    </strong>
                    <small>{{ item.hint }}</small>
                  </div>
                  <button
                    type="button"
                    class="protect-switch"
                    role="switch"
                    :aria-checked="wafIntentOn(item) ? 'true' : 'false'"
                    :aria-label="item.title"
                    :disabled="busy || isIntentDisabled(item)"
                    @click="onToggle(item.key, !intents[item.key])"
                  >
                    <span class="protect-switch__thumb" aria-hidden="true"></span>
                  </button>
                </div>
                <div class="protect-toggle protect-toggle--wrap" :class="{ 'is-locked': activeKey === PROTECTION_KEYS.OFF }">
                  <div class="protect-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Block action</span>
                      <InfoHint wide :text="BLOCK_ACTION_HELP" aria-label="Block action help" />
                    </strong>
                    <small>{{ blockStyleHint }}</small>
                  </div>
                  <div class="segment-toggle" role="radiogroup" aria-label="Block action">
                    <button
                      v-for="style in BLOCK_STYLES"
                      :key="style.id"
                      type="button"
                      class="segment-btn"
                      :class="{ active: intents.blockStyle === style.id }"
                      role="radio"
                      :aria-checked="intents.blockStyle === style.id ? 'true' : 'false'"
                      :disabled="busy || activeKey === PROTECTION_KEYS.OFF"
                      :title="style.hint"
                      @click="onBlockStyle(style.id)"
                    >
                      {{ style.label }}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

        <!-- WAF · rule groups -------------------------------------------- -->
        <div v-else-if="activeWafGroup" class="protect-page">
          <div v-if="wafRulesState === 'off'" class="cfg-subpanel__empty protect-empty">
            <h4>WAF is off for this site</h4>
            <p>Choose a security level to start filtering requests. You can add your own {{ activeWafNoun }} rules after that.</p>
            <button type="button" class="cfg-btn cfg-btn--primary" @click="activeItem = 'waf-level'">
              Choose a security level
            </button>
          </div>
          <div v-else-if="wafRulesState === 'shared'" class="cfg-subpanel__empty protect-empty">
            <h4>{{ sharedProfileTitle }}</h4>
            <p>
              Its rules are managed for you. To add or edit {{ activeWafNoun }} rules, make a custom copy
              for this site only — other sites are not affected.
            </p>
            <button type="button" class="cfg-btn cfg-btn--primary" :disabled="busy" @click="forkForAdvanced">
              Customize for this site
            </button>
          </div>
          <WafPanel
            v-else
            :key="`waf-${siteId}-${site?.wafId || 0}-${advancedKey}`"
            :site-id="siteId"
            :group="activeWafGroup"
          />
        </div>

        <!-- Proxy Shield -------------------------------------------------- -->
        <div v-else class="protect-page">
          <div v-if="shieldError" class="protect-banner protect-banner--warn" role="alert">{{ shieldError }}</div>
          <template v-else-if="shieldSettings">
            <div v-if="shieldAccessWarning" class="protect-banner protect-banner--warn" role="alert">
              <span><strong>Visitors may be blocked.</strong> {{ shieldAccessWarning }}</span>
              <button
                v-if="activeItem !== 'shield-gate'"
                type="button"
                class="protect-banner__action"
                @click="openShieldSettings('gate')"
              >
                Review
              </button>
            </div>
            <div v-else-if="!shieldEdges.length" class="protect-banner" role="status">
              <span>
                <strong>No edge assigned.</strong>
                Shield settings are saved, but they only take effect once an edge serves this site.
              </span>
            </div>
          </template>

          <template v-if="activeItem === 'shield-setup'">
            <p v-if="!shieldSettings && !shieldError" class="protect-muted">Loading Shield…</p>
            <div v-else-if="shieldSettings" class="cfg-sections">
              <section class="cfg-section cfg-section--wide" aria-labelledby="protect-service-title">
                <div class="cfg-section__head">
                  <div>
                    <h3 id="protect-service-title">Proxy Shield add-on</h3>
                    <p>
                      Application protection on top of the WAF. Leave it off for websites and APIs: their
                      general rules (access mode, scanner traps, network and request filters) are under WAF.
                    </p>
                  </div>
                  <span class="cfg-pill" :class="pillClass(shieldGroupTone)">{{ shieldGroupState }}</span>
                </div>
                <div v-if="shieldNeedsAddon" class="protect-addon-cta" role="note">
                  <p>
                    <strong>Proxy Shield is a paid add-on for this site.</strong>
                    <template v-if="shieldAddon?.status === 'expired' || shieldAddon?.status === 'cancelled'">
                      The add-on {{ shieldAddon.status === 'expired' ? 'expired' : 'was cancelled' }}, so Shield is off.
                    </template>
                    Order it to turn on Xtream / IPTV protection. It is billed per site and renews with the site — no request quota.
                  </p>
                  <RouterLink class="primary-btn" :to="{ name: 'order-new', query: { addon: '1', shield: String(siteId) } }">Order Proxy Shield</RouterLink>
                </div>
                <p v-else-if="shieldAddonUnlicensedAdmin" class="protect-muted">
                  No Proxy Shield add-on license on this site. As an admin you can still turn it on (trial or support).
                </p>
                <div class="protect-options" role="radiogroup" aria-label="Proxy Shield profile">
                  <button
                    v-for="type in SHIELD_ADDON_CHOICES"
                    :key="type.value"
                    type="button"
                    class="protect-option"
                    role="radio"
                    :class="{ 'is-active': shieldChoice === type.value }"
                    :aria-checked="shieldChoice === type.value ? 'true' : 'false'"
                    :disabled="shieldBusy || (shieldNeedsAddon && type.value !== 'off')"
                    @click="onShieldAddonChange(type.value)"
                  >
                    <span class="protect-option__radio" aria-hidden="true"></span>
                    <span class="protect-option__copy">
                      <strong>{{ type.label }}</strong>
                      <small>{{ type.hint }}</small>
                    </span>
                  </button>
                </div>
              </section>

              <section v-if="shieldAddonOn" class="cfg-section" aria-labelledby="protect-edge-title">
                <div class="cfg-section__head">
                  <div>
                    <h3 id="protect-edge-title" class="info-hint-heading">
                      <span>Edge protections</span>
                      <InfoHint
                        text="Xtream checks run on the CDN edge in front of your panel, after the WAF. Changes save instantly. Use Tune for thresholds."
                        aria-label="Edge protections help"
                      />
                    </h3>
                    <p>One-switch protections. Use Tune to adjust thresholds.</p>
                  </div>
                </div>
                <div class="protect-toggles">
                  <div
                    v-for="item in visibleShieldIntents"
                    :key="item.key"
                    class="protect-toggle"
                    :class="{ 'is-on': item.isOn(shieldSettings), 'is-locked': isShieldIntentLocked(item) }"
                  >
                    <div class="protect-toggle__copy">
                      <strong class="info-hint-heading">
                        <span>{{ item.title }}</span>
                        <InfoHint :text="item.help" :aria-label="`${item.title} help`" />
                      </strong>
                      <small>{{ item.isOn(shieldSettings) ? item.hint(shieldSettings) : item.offHint }}</small>
                    </div>
                    <button
                      type="button"
                      class="protect-toggle__tune"
                      :aria-label="`Tune ${item.title}`"
                      @click="openShieldSettings(item.section)"
                    >
                      Tune
                    </button>
                    <button
                      type="button"
                      class="protect-switch"
                      role="switch"
                      :aria-checked="item.isOn(shieldSettings) ? 'true' : 'false'"
                      :aria-label="item.title"
                      :disabled="shieldBusy || isShieldIntentLocked(item)"
                      @click="onShieldToggle(item, !item.isOn(shieldSettings))"
                    >
                      <span class="protect-switch__thumb" aria-hidden="true"></span>
                    </button>
                  </div>
                </div>
              </section>
            </div>
          </template>

          <SiteShieldPanel
            v-else
            :key="`shield-${siteId}-${shieldKey}`"
            hide-nav
            :site-id="siteId"
            :section="activeShieldSection"
            @saved="onShieldSaved"
            @navigate="onShieldNavigate"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuth } from '@/stores/auth'
import {
  fetchShieldDecisionSummary,
  fetchShieldOverview,
  fetchShieldSettings,
  updateShieldSettings,
} from '@/api/shield'
import { checkSiteProtection } from '@/api/protection'
import { fetchProtectionProfiles } from '@/api/wafRules'
import { fetchAntiCcRules, updateAntiCcRule, createAntiCcRule } from '@/api/wafAntiCc'
import { fetchGeoRules, updateGeoRule, createGeoRule } from '@/api/wafGeoLocation'
import { fetchResponseRules, updateResponseRule, createResponseRule } from '@/api/wafResponseFreq'
import { fetchSecondRules, updateSecondRule, createSecondRule } from '@/api/wafSecondFreqLimit'
import { fetchSecuritySummary, fetchSecurityRuleTypes } from '@/api/securityAnalytics'
import { forkSiteWafRule, updateSite } from '@/api/sites'
import { notifyError, notifySuccess } from '@/utils/notify'
import { notifySiteEdgeSync } from '@/utils/siteEdgeSync'
import { shieldDecisionLabel, shieldRefusalEntries } from '@/utils/shieldDecisions'
import {
  SHIELD_ADDON_CHOICES,
  shieldAddonChoice,
  shieldAddonLabel,
  shieldAddonPatch,
} from '@/utils/shieldService'
import {
  BLOCK_STYLES,
  PROTECTION_KEYS,
  PROTECTION_PROFILE_META,
  behaviorToBlockStyle,
  blockStyleToBehavior,
  resolveSiteProtectionKey,
  displayRuleSetName,
} from '@/utils/protectionProfiles'
import InfoHint from '../InfoHint.vue'
import SiteShieldPanel from './SiteShieldPanel.vue'
import WafPanel from './WafPanel.vue'

const TITLE = 'Protect'
const SHIELD_TITLE = 'Proxy Shield'

const props = defineProps({
  site: { type: Object, default: null },
  siteId: { type: [Number, String], default: null },
  focusShield: { type: Boolean, default: false },
})

const emit = defineEmits(['updated'])

const profiles = ref([])
const busy = ref(false)
const advancedKey = ref(0)
const statusError = ref('')
const blockedTotal = ref(0)
const topWafRule = ref(null)
const shieldSummary = ref({})

const shieldRefusals = computed(() => shieldRefusalEntries(shieldSummary.value))
const shieldRefusedTotal = computed(() =>
  shieldRefusals.value.reduce((sum, [, count]) => sum + count, 0),
)

const topReason = computed(() => {
  const shieldTop = shieldRefusals.value[0]
  const shieldCount = shieldTop ? shieldTop[1] : 0
  const wafCount = topWafRule.value?.count || 0
  if (!shieldCount && !wafCount) {
    return { label: 'None yet', hint: 'No blocks in the last 24 hours' }
  }
  if (shieldCount >= wafCount) {
    return { label: shieldDecisionLabel(shieldTop[0]), hint: `Shield · ${shieldCount.toLocaleString()} refused` }
  }
  return { label: topWafRule.value.label, hint: `WAF · ${wafCount.toLocaleString()} blocked` }
})
const intents = reactive({
  floodProtection: false,
  scannerProtection: false,
  blockHighRiskCountries: false,
  challengeBots: true,
  blockStyle: 'soft',
})
let intentsSaveSeq = 0
let intentsSaveChain = Promise.resolve()

const activeKey = computed(() => resolveSiteProtectionKey(props.site, profiles.value))

const activeProfileLabel = computed(() => {
  if (activeKey.value === PROTECTION_KEYS.CUSTOM) {
    return props.site?.wafName || 'Custom'
  }
  const meta = PROTECTION_PROFILE_META.find((item) => item.key === activeKey.value)
  return meta?.label || 'Off'
})

const activeTone = computed(() => {
  if (activeKey.value === PROTECTION_KEYS.OFF) return 'off'
  if (activeKey.value === PROTECTION_KEYS.STRICT) return 'strict'
  if (activeKey.value === PROTECTION_KEYS.CUSTOM) return 'custom'
  return 'on'
})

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

const helpJoin = (...parts) => parts.join('\n')

const SECURITY_LEVEL_HELP = helpJoin(
  'Security level — how strictly WAF filters this site',
  '',
  'What it is',
  '• A preset pack of WAF rules shared across sites, or a Custom copy for this site only.',
  '',
  'How it works',
  '• Off — no WAF filtering; requests reach origin as-is.',
  '• Essential — basic flood, scanner, and scraper cover.',
  '• Standard — recommended default for most sites.',
  '• Strict — tighter limits for high-risk or under-attack sites.',
  '• Custom — a site-only fork you can edit under Access / Rate / Request without changing other sites.',
  '• Editing Quick settings on a shared pack (Essential / Standard / Strict) also forks Custom for this site.',
  '',
  'When to use',
  '• Start with Standard. Move to Strict under attack. Use Custom when you need your own rules.',
  '',
  'When not to use',
  '• Leave Off only for staging or when another layer already filters everything.'
)

const QUICK_SETTINGS_HELP = helpJoin(
  'Quick settings — common toggles on the active level',
  '',
  'What it is',
  '• Shortcuts that turn major WAF protections on or off without opening rule editors.',
  '',
  'How it works',
  '• Changes save immediately on the active pack.',
  '• On Essential / Standard / Strict, the first edit forks a Custom copy for this site only.',
  '• Disabled while Security level is Off — choose a level first.',
  '',
  'When to use',
  '• Flip flood / scanner / GEO / challenge without writing individual rules.',
  '',
  'When not to use',
  '• For fine-grained URLs, countries, or headers, use Access control / Rate limits / Request filters instead.'
)

const BLOCK_ACTION_HELP = helpJoin(
  'Block action — how matching requests are refused',
  '',
  'What it is',
  '• Soft / Hard / Ban map to WAF Behavior on the quick-setting rules.',
  '',
  'How it works',
  '• Soft (Deny) — return an error response to the client. Best default.',
  '• Hard (Drop) — close the connection with no response body.',
  '• Ban (Drop + Block) — drop and temporarily block the source IP at the edge.',
  '',
  'When to use',
  '• Soft for most sites. Hard/Ban when you want silent discard or temporary IP bans.',
  '',
  'When not to use',
  '• Avoid Ban as the everyday default — short false positives can lock out real users.'
)

const intentItems = [
  {
    key: 'floodProtection',
    short: 'Request floods',
    title: 'Stop request floods',
    hint: 'Anti-CC and per-second limits',
    help: helpJoin(
      'Stop request floods — Anti-CC and per-second caps',
      '',
      'What it is',
      '• Turns on Anti-CC and per-second rate limits for /*.',
      '',
      'How it works',
      '• Counts requests from each source; excess trips the challenge or block action.',
      '• Applies site-wide (/*) via the active WAF pack.',
      '',
      'When to use',
      '• Traffic spikes, bot floods, or origin overload.',
      '',
      'When not to use',
      '• Turn off only if you manage rate limits yourself under Rate limits.'
    ),
  },
  {
    key: 'scannerProtection',
    short: 'Path guessing',
    title: 'Throttle path guessing',
    hint: 'Limit repeated 404 / 401 responses',
    help: helpJoin(
      'Throttle path guessing — limit scanner-style responses',
      '',
      'What it is',
      '• Caps clients that generate many 404 / 401 responses.',
      '',
      'How it works',
      '• Tallies failed/not-found style responses in a short window, then applies Block action.',
      '• Typical of directory scanners and credential stuffing probes.',
      '',
      'When to use',
      '• Public sites that see path guessing or login probing.',
      '',
      'When not to use',
      '• APIs that legitimately return many 401/404s may need a higher custom limit instead.'
    ),
  },
  {
    key: 'blockHighRiskCountries',
    short: 'High-risk countries',
    title: 'Block high-risk countries',
    hint: 'GEO deny for CN, RU, IR, KP',
    help: helpJoin(
      'Block high-risk countries — GEO deny preset',
      '',
      'What it is',
      '• Adds a GEO deny list for China, Russia, Iran, and North Korea.',
      '',
      'How it works',
      '• Client IP country is looked up at the edge; matching countries are refused.',
      '• Adjust or expand the list later under Access control → GEO.',
      '',
      'When to use',
      '• When you do not serve those markets and want a fast GEO baseline.',
      '',
      'When not to use',
      '• Leave off if you have customers or partners in those countries — GEO uses exit IP (VPN users included).'
    ),
  },
  {
    key: 'challengeBots',
    short: 'Bot challenge',
    title: 'Challenge suspected bots',
    hint: 'Challenge instead of a plain return code',
    help: helpJoin(
      'Challenge suspected bots — interactive check on floods',
      '',
      'What it is',
      '• When flood protection trips, challenge the client instead of a plain error code.',
      '',
      'How it works',
      '• Requires Stop request floods to be on; otherwise this switch stays locked.',
      '• Browsers can solve the challenge; many simple bots cannot.',
      '',
      'When to use',
      '• Browser-facing sites where you want to filter bots without hard-blocking everyone.',
      '',
      'When not to use',
      '• Pure APIs or non-browser clients that cannot complete a challenge — keep Soft return codes instead.'
    ),
    requiresFlood: true,
  },
]

// Left navigation: one item is open at a time. WAF and Proxy Shield are
// separate groups so it is always clear which layer a setting belongs to.
const activeItem = ref(props.focusShield ? 'shield-setup' : 'overview')
const rootRef = ref(null)
const shieldSettings = ref(null)
const shieldOverview = ref(null)
const shieldError = ref('')
const shieldBusy = ref(false)
const shieldKey = ref(0)

const shieldLayers = computed(() => shieldOverview.value?.layers || [])
const shieldEdges = computed(() => shieldOverview.value?.edges || [])
const shieldAccessWarning = computed(() => {
  const s = shieldSettings.value
  if (!s) return ''
  if (s.maintenanceMode && s.whitelistOnly) return 'Maintenance and whitelist-only are both on — most visitors get 503.'
  if (s.maintenanceMode) return 'Maintenance mode is on — visitors see the maintenance message (503).'
  if (s.whitelistOnly) return 'Whitelist-only is on — only listed IPs get through.'
  return ''
})

const shieldTone = computed(() => {
  if (shieldError.value || !shieldSettings.value) return 'off'
  if (shieldAccessWarning.value) return 'warn'
  if (!shieldEdges.value.length) return 'off'
  const states = shieldLayers.value.map((l) => l.state)
  if (states.some((s) => s === 'warn')) return 'warn'
  return states.some((s) => s === 'ok') ? 'on' : 'off'
})

const shieldStatusLabel = computed(() => {
  if (shieldError.value) return 'Unavailable'
  if (!shieldSettings.value) return 'Loading…'
  if (shieldAccessWarning.value) return 'Access locked'
  if (!shieldEdges.value.length) return 'No edge'
  if (shieldTone.value === 'on') return 'Protecting'
  if (shieldTone.value === 'warn') return 'Needs attention'
  return 'Standby'
})

const shieldLayerCount = computed(
  () => `${shieldLayers.value.filter((layer) => layer.state === 'ok').length}/${shieldLayers.value.length}`,
)

const shieldEdgesLabel = computed(() => {
  const n = shieldEdges.value.length
  if (!n) return 'None assigned'
  return `${n} edge${n === 1 ? '' : 's'}`
})

const shieldMetricHint = computed(() => {
  if (shieldError.value) return 'Could not load Shield'
  if (!shieldSettings.value) return 'Loading…'
  if (!shieldEdges.value.length) return 'No edge assigned'
  return `${shieldLayerCount.value} layers on · ${shieldEdgesLabel.value}`
})

const shieldSummaryHint = computed(() => {
  if (shieldError.value) return shieldError.value
  if (!shieldSettings.value) return 'Loading Shield…'
  if (shieldAccessWarning.value) return shieldAccessWarning.value
  if (!shieldEdges.value.length) return 'Settings are saved, but no edge is enforcing them yet.'
  if (shieldTone.value === 'on') {
    return `Enforcing on ${shieldEdgesLabel.value} · ${shieldLayerCount.value} layers on.`
  }
  if (shieldTone.value === 'warn') return 'One or more Shield layers need attention.'
  return 'Standing by — no protection layer is switched on.'
})

const shieldIntentItems = [
  {
    key: 'attack',
    short: 'Attack defense',
    title: 'Auto attack defense',
    protection: true,
    section: 'protection',
    help: [
      'Auto attack defense',
      '',
      'Mode',
      '• Off — idle. Auto — arms on a spike. Always — stays armed.',
      '',
      'Auto triggers (either one)',
      '• Threshold / min — absolute requests-per-minute.',
      '• × baseline — multiple of this site’s usual rate (e.g. 5× normal).',
      '',
      'Note',
      '• Existing connections are not cut.',
      '• Use Tune for thresholds and Smart detection.',
    ].join('\n'),
    offHint: 'Off · floods reach your origin until the WAF reacts',
    hint: (s) =>
      s.attackMode === 'always'
        ? 'Always armed'
        : `Arms above ${Number(s.attackThresholdRpm || 0).toLocaleString()} rpm or ${s.attackMultiple || 0}× baseline`,
    isOn: (s) => String(s.attackMode || 'off') !== 'off',
    patch: (s, on) => ({ attackMode: on ? (s.attackMode && s.attackMode !== 'off' ? s.attackMode : 'auto') : 'off' }),
  },
  {
    key: 'scan',
    short: 'Scanner traps',
    title: 'Scanner traps',
    protection: true,
    section: 'protection',
    help: [
      'Scanner traps',
      '',
      'What it does',
      '• Bans IPs that probe /.env, admin panels and other scanner paths.',
      '• Ban length is set under Attack & network → Ban (min).',
      '',
      'Related',
      '• Deny direct IP (same page) refuses bare-IP Host headers.',
    ].join('\n'),
    offHint: 'Off · scanner probes are not banned',
    hint: (s) => `Ban probes of /.env and scanner paths for ${s.scanTrapBanMinutes || 0} min`,
    isOn: (s) => Boolean(s.scanTrapEnabled),
    patch: (_s, on) => ({ scanTrapEnabled: on }),
  },
  {
    key: 'anon',
    short: 'VPN / Tor / datacenter',
    title: 'Block VPN, Tor & datacenter',
    protection: true,
    section: 'protection',
    help: [
      'Block VPN, Tor & datacenter',
      '',
      'Quick switch',
      '• On blocks all three net types at once.',
      '• Off clears all three.',
      '',
      'Fine control',
      '• Use Tune → Attack & network to toggle VPN / Tor / Datacenter individually.',
      '• ASN Allow / Deny can make exceptions or hard-deny specific networks.',
    ].join('\n'),
    offHint: 'Off · VPN, Tor and hosting networks allowed',
    hint: (s) => {
      const on = [s.blockVpn && 'VPN', s.blockTor && 'Tor', s.blockDatacenter && 'datacenter'].filter(Boolean)
      return on.length === 3 ? 'Blocking VPN, Tor and datacenter' : `Blocking ${on.join(' and ')} only`
    },
    isOn: (s) => Boolean(s.blockVpn || s.blockTor || s.blockDatacenter),
    patch: (_s, on) => ({ blockVpn: on, blockTor: on, blockDatacenter: on }),
  },
  {
    key: 'sharing',
    short: 'Account sharing',
    title: 'Stop account sharing',
    section: 'sharing',
    addon: true,
    help: [
      'Stop account sharing',
      '',
      'What it does',
      '• Alerts, then temporarily closes a login seen from too many IPs or providers.',
      '',
      'Requirement',
      '• Edge must read the account (Basic auth, username query, or portal token).',
      '',
      'Tune',
      '• Window, Alert, Close, and Max reopens are under Sharing.',
    ].join('\n'),
    offHint: 'Off',
    hint: (s) =>
      `Close a login seen from ${s.sharingCloseIps || 0}+ IPs in ${s.sharingWindowMinutes || 60} min`,
    isOn: (s) => Boolean(s.sharingEnabled),
    patch: (_s, on) => ({ sharingEnabled: on }),
  },
  {
    key: 'mac',
    short: 'Device-ID scans',
    title: 'Stop device-ID scans',
    section: 'sharing',
    help: [
      'Stop device-ID scans',
      '',
      'What it does',
      '• Bans an IP that tries too many device IDs (MACs) in a short window.',
      '• Typical MAG / Stalker / set-top-box brute force.',
      '',
      'Tune',
      '• Limits are under Sharing → Device-ID scan.',
    ].join('\n'),
    offHint: 'Off',
    addon: true,
    hint: (s) => `Ban after ${s.macScanLimit || 0} device IDs in ${s.macScanWindowSeconds || 0}s`,
    isOn: (s) => Boolean(s.macScanEnabled),
    patch: (_s, on) => ({ macScanEnabled: on }),
  },
]

const auth = useAuth()
const isAdmin = computed(() => String(auth.state.user?.role || '').toLowerCase() === 'admin')
const shieldChoice = computed(() => shieldAddonChoice(shieldSettings.value))
// The overview carries the add-on license when the panel bills it (absent: not billed).
const shieldAddon = computed(() => shieldOverview.value?.addon || null)
const shieldAddonUnlicensed = computed(() => Boolean(shieldAddon.value && !shieldAddon.value.licensed))
// A customer needs the add-on to turn Shield on; one already on can stay on or be turned off.
const shieldNeedsAddon = computed(() => shieldAddonUnlicensed.value && !isAdmin.value && shieldChoice.value === 'off')
const shieldAddonUnlicensedAdmin = computed(() => shieldAddonUnlicensed.value && isAdmin.value)
const shieldAddonOn = computed(() => shieldChoice.value !== 'off')
// Setup page: the add-on's own switches. General rules live under WAF · Edge rules.
const visibleShieldIntents = computed(() => (shieldAddonOn.value ? shieldIntentItems.filter((item) => item.addon) : []))
// Overview: every general rule, plus the add-on switches when it is on.
const summaryShieldIntents = computed(() =>
  shieldIntentItems.filter((item) => !item.addon || shieldAddonOn.value),
)
const shieldGroupState = computed(() => (shieldSettings.value && !shieldAddonOn.value ? 'Off' : shieldStatusLabel.value))
const shieldGroupTone = computed(() => (shieldSettings.value && !shieldAddonOn.value ? 'off' : shieldTone.value))
// Turning the add-on off hides its pages; do not leave the view on one.
watch([shieldAddonOn, () => activeItem.value], ([on, item]) => {
  if (shieldSettings.value && !on && (item === 'shield-access' || item === 'shield-sharing')) {
    activeItem.value = 'shield-setup'
  }
})

const pillClass = (tone) => {
  if (tone === 'on' || tone === 'strict' || tone === 'custom') return 'on'
  if (tone === 'warn') return 'is-pending'
  return 'cfg-pill--muted'
}

const saveShieldPatch = async (patch, successMessage) => {
  if (!props.siteId || !shieldSettings.value || shieldBusy.value) return
  shieldBusy.value = true
  const previous = shieldSettings.value
  shieldSettings.value = { ...previous, ...patch }
  try {
    shieldSettings.value = await updateShieldSettings(props.siteId, shieldSettings.value)
    shieldKey.value += 1
    notifySuccess(SHIELD_TITLE, successMessage)
    shieldOverview.value = await fetchShieldOverview(props.siteId).catch(() => shieldOverview.value)
  } catch (error) {
    shieldSettings.value = previous
    notifyError(SHIELD_TITLE, error?.message || 'Could not update Shield.')
  } finally {
    shieldBusy.value = false
  }
}

const onShieldAddonChange = (choice) => {
  if (choice === shieldChoice.value) return
  const patch = shieldAddonPatch(choice, shieldSettings.value)
  saveShieldPatch(
    patch,
    patch.enabled ? `Proxy Shield on · ${shieldAddonLabel(patch)}.` : 'Proxy Shield off.',
  )
}

const isShieldIntentLocked = () => false

const loadShield = async () => {
  if (!props.siteId) return
  try {
    const [settings, overview] = await Promise.all([
      fetchShieldSettings(props.siteId),
      fetchShieldOverview(props.siteId).catch(() => null),
    ])
    shieldSettings.value = settings
    shieldOverview.value = overview
    shieldError.value = ''
  } catch (error) {
    shieldSettings.value = null
    shieldError.value = error?.message || 'Shield settings could not be loaded.'
  }
}

const onShieldToggle = (item, on) => {
  if (!shieldSettings.value) return
  saveShieldPatch(item.patch(shieldSettings.value, on), `${item.title} ${on ? 'on' : 'off'}.`)
}

const onShieldSaved = async (settings) => {
  if (settings) shieldSettings.value = settings
  shieldOverview.value = await fetchShieldOverview(props.siteId).catch(() => shieldOverview.value)
}

const scrollToShield = async () => {
  activeItem.value = 'shield-setup'
  await nextTick()
  rootRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const openShieldSettings = (section = 'protection') => {
  activeItem.value = `shield-${section}`
}

const onShieldNavigate = (target) => {
  if (!target) return
  activeItem.value = String(target)
}

const isIntentDisabled = (item) =>
  activeKey.value === PROTECTION_KEYS.OFF || (item.requiresFlood && !intents.floodProtection)

const wafIntentOn = (item) => !isIntentDisabled(item) && Boolean(intents[item.key])

const needsForkForAdvanced = computed(
  () => String(props.site?.wafRole || '').toLowerCase() === 'predefined',
)

const wafLevelShort = computed(() => {
  if (activeKey.value === PROTECTION_KEYS.CUSTOM) return 'Custom'
  return PROTECTION_PROFILE_META.find((item) => item.key === activeKey.value)?.label || 'Off'
})

const wafMetricHint = computed(() => {
  if (activeKey.value === PROTECTION_KEYS.OFF) return 'Requests are not filtered'
  const on = intentItems.filter((item) => wafIntentOn(item)).length
  return `${on} of ${intentItems.length} quick settings on`
})

const wafSummaryHint = computed(() => {
  if (activeKey.value === PROTECTION_KEYS.OFF) return 'Off — requests reach your origin without WAF filtering.'
  if (activeKey.value === PROTECTION_KEYS.CUSTOM) return 'Filtering with a rule set only this site uses.'
  const meta = PROTECTION_PROFILE_META.find((item) => item.key === activeKey.value)
  return `${meta?.label || 'Shared'} profile — ${String(meta?.promise || '').replace(/\.$/, '').toLowerCase()}.`
})

const customLevelHint = computed(() => {
  if (activeKey.value !== PROTECTION_KEYS.CUSTOM) return 'Start from the current level and edit every rule yourself.'
  return props.site?.wafName
    ? `Using “${props.site.wafName}” — rules only this site uses.`
    : 'Using a rule set only this site uses.'
})

const activeBlockStyle = computed(
  () => BLOCK_STYLES.find((item) => item.id === intents.blockStyle) || BLOCK_STYLES[0],
)
const blockStyleLabel = computed(() => activeBlockStyle.value.label)
const blockStyleHint = computed(() => activeBlockStyle.value.hint)

const navGroups = computed(() => [
  {
    id: 'summary',
    label: 'Summary',
    items: [
      { id: 'overview', label: 'Overview', hint: 'Status & blocked traffic' },
      { id: 'test-request', label: 'Test request', hint: 'Would this URL pass?' },
      { id: 'shield-tools', label: 'Tools', hint: 'Ask, CLI, backups' },
    ],
  },
  {
    id: 'waf',
    label: 'WAF',
    state: wafLevelShort.value,
    tone: activeTone.value === 'off' ? 'off' : 'on',
    items: [
      { id: 'waf-level', label: 'Security level', hint: 'Profile & quick settings' },
      { id: 'waf-access', label: 'Access control', hint: 'IP lists, reputation, GEO' },
      { id: 'waf-rate', label: 'Rate limits', hint: 'Anti-CC & request caps' },
      { id: 'waf-request', label: 'Request filters', hint: 'Headers & user agents' },
      { id: 'shield-protection', label: 'Edge rules', hint: 'Traps, network, filters' },
      { id: 'shield-gate', label: 'Access mode', hint: 'Maintenance, whitelist only' },
    ],
  },
  {
    id: 'shield',
    label: 'Proxy Shield',
    state: shieldGroupState.value,
    tone: shieldGroupTone.value,
    items: [
      { id: 'shield-setup', label: 'Setup', hint: shieldAddonOn.value ? shieldAddonLabel(shieldSettings.value) : 'Add-on · off' },
      ...(shieldAddonOn.value
        ? [
            { id: 'shield-access', label: 'Limits & users', hint: 'Streams, API, user blocks' },
            { id: 'shield-sharing', label: 'Sharing', hint: 'Multi-IP & devices' },
          ]
        : []),
    ],
  },
])

const commonTasks = [
  { label: 'Test if a URL would pass or be blocked', where: 'Summary · Test request', to: 'test-request' },
  { label: 'Block or allow an IP or country', where: 'WAF · Access control', to: 'waf-access' },
  { label: 'Limit how fast clients can request', where: 'WAF · Rate limits', to: 'waf-rate' },
  { label: 'Filter by header or user agent', where: 'WAF · Request filters', to: 'waf-request' },
  { label: 'Block VPN, Tor and datacenter traffic', where: 'WAF · Edge rules', to: 'shield-protection' },
  { label: 'Restrict the site to allowed IPs', where: 'WAF · Access control + Access mode', to: 'shield-gate' },
  { label: 'Stop Xtream account sharing', where: 'Proxy Shield · Setup', to: 'shield-setup' },
]

const TEST_REQUEST_HELP = [
  'Test request — simulate protection for a URL',
  '',
  'What it is',
  '• Checks this site’s current WAF pack and Proxy Shield settings against a sample request.',
  '',
  'How it works',
  '• Matches URL plus optional method, IP, country, User-Agent, Referrer, Origin, Cookie.',
  '• Requests + Window simulate floods against Anti-CC / rate limits / Shield API caps.',
  '• Response code tests response-frequency rules (e.g. many 404s).',
  '• Does not send traffic to the edge — it evaluates the rules stored for this site.',
  '',
  'When to use',
  '• Before tightening rules, verify a real path still passes.',
  '• After adding a block, confirm the intended URL / GEO / flood case is covered.',
  '',
  'When not to use',
  '• Not a live edge probe — attack mode scoring and live bans still depend on real traffic.',
].join('\n')

const TEST_PATH_HELP = [
  'URL path — request path to test',
  '',
  'What it is',
  '• Path (or full URL) the client would request.',
  '',
  'How it works',
  '• Matched against WAF rule URLs and Shield path filters / scan traps.',
  '• /* in rules matches all paths. You can paste /api/health or https://host/api/health.',
  '',
  'When to use',
  '• Exact endpoints you care about (login, health, admin, APIs).',
].join('\n')

const TEST_IP_HELP = [
  'Client IP — optional source address',
  '',
  'What it is',
  '• IP used for whitelist / blacklist / whitelist-only / maintenance checks.',
  '',
  'How it works',
  '• Leave empty to see URL matches that still depend on IP.',
  '• Provide an IP to resolve allow-list and deny-list outcomes.',
].join('\n')

const TEST_UA_HELP = [
  'User-Agent — optional client header',
  '',
  'What it is',
  '• Compared to WAF User-Agent rules and Shield UA filters.',
  '',
  'How it works',
  '• Leave empty if you only care about path matching.',
  '• Use (empty) to simulate a missing User-Agent for empty-UA filters.',
].join('\n')

const TEST_COUNTRY_HELP = [
  'Country — simulated client GEO',
  '',
  'What it is',
  '• ISO country code as if looked up from the client IP (e.g. CN, US, RU).',
  '',
  'How it works',
  '• Matched against WAF GEO Black/White lists for this URL.',
  '• Black lists block listed countries; White lists block everyone else.',
].join('\n')

const TEST_REFERRER_HELP = [
  'Referrer — Referer request header',
  '',
  'What it is',
  '• Value of the Referer header sent by the client.',
  '',
  'How it works',
  '• Used by Shield referrer filters and WAF Anti-header rules on Referer.',
].join('\n')

const TEST_ORIGIN_HELP = [
  'Origin — Origin request header',
  '',
  'What it is',
  '• CORS Origin header from the browser or API client.',
  '',
  'How it works',
  '• Matched by WAF Anti-header rules that watch Origin.',
].join('\n')

const TEST_COOKIE_HELP = [
  'Cookie — Cookie request header',
  '',
  'What it is',
  '• Raw Cookie header string.',
  '',
  'How it works',
  '• Matched by WAF Anti-header rules that watch Cookie.',
].join('\n')

const TEST_REQUESTS_HELP = [
  'Requests — how many requests in the window',
  '',
  'What it is',
  '• Simulated request volume from one client.',
  '',
  'How it works',
  '• Compared to Anti-CC, interval / per-second limits, and Shield API/min caps.',
  '• Use a high number (e.g. 500) to see if flood protection would trip.',
].join('\n')

const TEST_WINDOW_HELP = [
  'Window (s) — seconds the Requests count spans',
  '',
  'What it is',
  '• Time span for the simulated request burst.',
  '',
  'How it works',
  '• Volume is scaled into each rule’s own window (e.g. per-second vs per-minute).',
  '• Example: 200 requests in 10s is a sharp burst; 200 in 600s is a slow scrape.',
].join('\n')

const TEST_RESPONSE_HELP = [
  'Response code — simulated origin status',
  '',
  'What it is',
  '• Status the origin would return (for response-frequency rules).',
  '',
  'How it works',
  '• Exact codes (404) or expressions like not 200.',
  '• Combined with Requests / Window to test scanner-style 404 floods.',
].join('\n')

const testMethods = ['GET', 'POST', 'PUT', 'DELETE', 'HEAD', 'PATCH', 'OPTIONS']
const testForm = reactive({
  path: '/',
  method: 'GET',
  ip: '',
  country: '',
  userAgent: '',
  referrer: '',
  origin: '',
  cookie: '',
  requestCount: 1,
  windowSeconds: 60,
  responseCode: '',
})
const testBusy = ref(false)
const testError = ref('')
const testResult = ref(null)
const testResultOpen = ref(false)
const testDetailsOpen = ref(false)

const closeTestResult = () => {
  testResultOpen.value = false
  testDetailsOpen.value = false
}

/** Collapse dry-run / conditional into PASS so the dialog shows only Pass vs Blocked. */
const toDisplayVerdict = (verdict) => (verdict === 'block' ? 'block' : verdict === 'off' ? 'off' : 'allow')

const testDisplayVerdict = computed(() => toDisplayVerdict(testResult.value?.verdict || 'allow'))

const testVerdictLabel = computed(() => {
  if (testDisplayVerdict.value === 'block') return 'BLOCKED'
  if (testDisplayVerdict.value === 'off') return 'OFF'
  return 'PASS'
})

const testVerdictHeadline = computed(() => {
  if (testDisplayVerdict.value === 'block') return 'This request would be blocked'
  return 'This request would pass'
})

const analyzeLayer = (layer, title, subtitle) => {
  const raw = layer?.verdict || 'allow'
  const displayVerdict = toDisplayVerdict(raw)
  const matches = layer?.matches || []
  const blocked = matches.filter((m) => m.outcome === 'block')
  const review = matches.filter((m) => m.outcome === 'conditional' || m.outcome === 'dry_run')
  return {
    id: title.toLowerCase().replace(/\s+/g, '-'),
    title,
    subtitle,
    displayVerdict,
    status: displayVerdict === 'block' ? 'BLOCKED' : displayVerdict === 'off' ? 'OFF' : 'PASS',
    blocked,
    review,
  }
}

const testLayerAnalyses = computed(() => {
  const result = testResult.value
  if (!result) return []
  return [
    analyzeLayer(
      result.waf,
      'WAF',
      result.waf?.label || (result.waf?.active ? 'Active pack' : 'Off'),
    ),
    analyzeLayer(
      result.shield,
      'Proxy Shield',
      'Edge access, traps & filters',
    ),
  ]
})

const flattenLayerMatches = (key) => {
  const rows = []
  for (const layer of testLayerAnalyses.value) {
    for (const m of layer[key] || []) {
      rows.push({ ...m, layer: layer.id, layerLabel: layer.title })
    }
  }
  return rows
}

const testBlockingMatches = computed(() => flattenLayerMatches('blocked'))
const testReviewMatches = computed(() => flattenLayerMatches('review'))

const blockSuggestionForMatch = (m) => {
  const group = m.group || ''
  const layer = m.layerLabel || (m.layer === 'waf' ? 'WAF' : 'Proxy Shield')
  const rule = formatMatchGroup(group)
  const name = m.name ? ` (${m.name})` : ''
  const title = `${layer} · ${rule}${name}`
  const reason = m.detail || `${rule} matched this request.`
  const suggestions = {
    blacklist: 'Remove or narrow this blacklist rule, or allow the client IP if it should be trusted.',
    geo: 'Allow this country in GEO, switch the rule to White/Black as needed, or exclude this URL from the GEO rule.',
    user_agent: 'Adjust the User-Agent match, or exclude this path if legitimate clients use that agent.',
    anti_header: 'Relax the anti-header rule, or ensure the request sends the required headers.',
    anti_cc: 'Raise the Anti-CC threshold, lengthen the window, or exclude this URL from flood protection.',
    interval_limit: 'Increase the interval limit, widen the window, or exclude this path.',
    second_limit: 'Raise the per-second limit, or exclude this URL from the rate rule.',
    response_freq: 'Raise the response-frequency limit, or stop counting this status code for this path.',
    maintenance: 'Turn off Proxy Shield maintenance mode, or add this client to the maintenance allow list.',
    whitelist_only: 'Add the client IP to the whitelist, or disable whitelist-only mode.',
    api_limit: 'Raise the API limit per IP, or reduce request volume for this test.',
    trap: 'Avoid this scanner-trap path, or disable/adjust scanner traps in Proxy Shield.',
    filter: 'Edit or remove the matching Shield request filter, or set it to dry-run while tuning.',
  }
  return {
    title,
    reason,
    suggest: suggestions[group] || `Review the ${layer} ${rule.toLowerCase()} rule that matched, or change the request so it no longer hits it.`,
  }
}

const testBlockSuggestions = computed(() => {
  if (testDisplayVerdict.value !== 'block') return []
  const seen = new Set()
  const out = []
  for (const m of testBlockingMatches.value) {
    const item = blockSuggestionForMatch(m)
    const key = `${item.title}|${item.reason}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(item)
  }
  return out
})

const GEO_NAME_BY_ISO = {
  CN: 'China',
  RU: 'Russia',
  IR: 'Iran',
  KP: 'North Korea',
  US: 'United States',
  GB: 'United Kingdom',
  DE: 'Germany',
  FR: 'France',
  BR: 'Brazil',
  IN: 'India',
  JP: 'Japan',
  KR: 'South Korea',
  TR: 'Turkey',
  UA: 'Ukraine',
  NL: 'Netherlands',
  PL: 'Poland',
  IT: 'Italy',
  ES: 'Spain',
  CA: 'Canada',
  AU: 'Australia',
}

const countryLabelForTest = (code) => {
  const iso = String(code || '').trim().toUpperCase()
  if (!iso) return ''
  const name = GEO_NAME_BY_ISO[iso]
  return name ? `${name} (${iso})` : iso
}

const testPassBlockOptions = computed(() => {
  if (testDisplayVerdict.value === 'block') return []
  const result = testResult.value
  if (!result) return []
  const input = result.input || {}
  const path = input.path || '/'
  const method = input.method || 'GET'
  const ip = String(input.ip || '').trim()
  const country = String(input.country || '').trim().toUpperCase()
  const ua = String(input.userAgent || '').trim()
  const referrer = String(input.referrer || '').trim()
  const origin = String(input.origin || '').trim()
  const requestCount = Number(input.requestCount || 0)
  const options = []

  if (!result.waf?.active || testDisplayVerdict.value === 'off' || activeKey.value === PROTECTION_KEYS.OFF) {
    options.push({
      title: 'WAF · Security level',
      action: 'Turn on WAF (Standard or Strict) so request rules can block traffic.',
      how: 'Protect → Security level',
      to: 'waf-level',
      cta: 'Open level',
    })
  }

  if (ip) {
    options.push({
      title: 'WAF · Blacklist',
      action: `Blacklist IP ${ip} for ${method} ${path}.`,
      how: 'Protect → Access control → Blacklist',
      to: 'waf-access',
      cta: 'Open access',
    })
  } else {
    options.push({
      title: 'WAF · Blacklist',
      action: `Add a blacklist rule for ${method} ${path} (optionally scoped to a client IP).`,
      how: 'Protect → Access control → Blacklist',
      to: 'waf-access',
      cta: 'Open access',
    })
  }

  if (country) {
    options.push({
      title: 'WAF · GEO',
      action: `Add a Black GEO rule for ${countryLabelForTest(country)} covering ${path}.`,
      how: 'Protect → Access control → GEO',
      to: 'waf-access',
      cta: 'Open GEO',
    })
  } else {
    options.push({
      title: 'WAF · GEO',
      action: `Block high-risk countries for ${path}, or re-test with a country code (e.g. RU).`,
      how: 'Protect → Access control → GEO',
      to: 'waf-access',
      cta: 'Open GEO',
    })
  }

  if (ua) {
    options.push({
      title: 'WAF · User-Agent',
      action: `Block User-Agents containing “${ua.length > 48 ? `${ua.slice(0, 48)}…` : ua}” on ${path}.`,
      how: 'Protect → Request filters → User-Agent',
      to: 'waf-request',
      cta: 'Open request',
    })
  }

  if (referrer || origin) {
    options.push({
      title: 'Proxy Shield · Request filter',
      action: referrer
        ? `Refuse requests whose Referrer matches “${referrer.length > 40 ? `${referrer.slice(0, 40)}…` : referrer}”.`
        : `Refuse requests whose Origin matches “${origin}”.`,
      how: 'Proxy Shield → Attack & network → Filters',
      to: 'shield-protection',
      cta: 'Open filters',
    })
  }

  options.push({
    title: 'Proxy Shield · Request filter',
    action: `Add a Shield filter that refuses ${method} ${path}.`,
    how: 'Proxy Shield → Attack & network → Filters',
    to: 'shield-protection',
    cta: 'Open filters',
  })

  if (requestCount > 1) {
    options.push({
      title: 'WAF · Rate limit',
      action: `Tighten Anti-CC / per-second limits so ${requestCount} requests in this window are refused.`,
      how: 'Protect → Rate limits',
      to: 'waf-rate',
      cta: 'Open rate',
    })
  } else {
    options.push({
      title: 'WAF · Rate limit',
      action: `Add or tighten rate limits on ${path} if this client floods the URL.`,
      how: 'Protect → Rate limits',
      to: 'waf-rate',
      cta: 'Open rate',
    })
  }

  if (activeKey.value !== PROTECTION_KEYS.STRICT && activeKey.value !== PROTECTION_KEYS.OFF) {
    options.push({
      title: 'WAF · Strict pack',
      action: 'Switch to Strict for tighter GEO, UA, and flood defaults.',
      how: 'Protect → Security level → Strict',
      to: 'waf-level',
      cta: 'Open level',
    })
  }

  // Keep the list focused: prefer signal-specific options first, cap length.
  const priority = (item) => {
    if (item.title.includes('Security level') && (!result.waf?.active || activeKey.value === PROTECTION_KEYS.OFF)) return 0
    if (ip && item.title.includes('Blacklist')) return 1
    if (country && item.title.includes('GEO')) return 1
    if (ua && item.title.includes('User-Agent')) return 1
    if ((referrer || origin) && item.title.includes('Request filter')) return 2
    if (item.title.includes('Strict')) return 8
    return 5
  }
  return [...options].sort((a, b) => priority(a) - priority(b)).slice(0, 5)
})

const openTestBlockOption = async (item) => {
  if (!item?.to) return
  closeTestResult()
  activeItem.value = item.to
  await nextTick()
  rootRef.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const formatMatchGroup = (group) => {
  const labels = {
    whitelist: 'Whitelist',
    blacklist: 'Blacklist',
    geo: 'GEO',
    user_agent: 'User-Agent',
    anti_header: 'Anti-header',
    anti_cc: 'Anti-CC',
    interval_limit: 'Interval limit',
    second_limit: 'Per-second limit',
    response_freq: 'Response frequency',
    maintenance: 'Maintenance',
    whitelist_only: 'Whitelist-only',
    api_limit: 'API limit',
    trap: 'Scanner trap',
    filter: 'Request filter',
  }
  return labels[group] || group || 'Rule'
}

const runProtectionTest = async () => {
  if (!props.siteId || !testForm.path.trim()) return
  testBusy.value = true
  testError.value = ''
  try {
    testResult.value = await checkSiteProtection(props.siteId, {
      path: testForm.path.trim(),
      method: testForm.method,
      ip: testForm.ip.trim(),
      country: testForm.country.trim().toUpperCase(),
      userAgent: testForm.userAgent.trim(),
      referrer: testForm.referrer.trim(),
      origin: testForm.origin.trim(),
      cookie: testForm.cookie.trim(),
      requestCount: Number(testForm.requestCount) || 0,
      windowSeconds: Number(testForm.windowSeconds) || 60,
      responseCode: testForm.responseCode.trim(),
    })
    testDetailsOpen.value = false
    testResultOpen.value = true
    await nextTick()
  } catch (error) {
    testResult.value = null
    testResultOpen.value = false
    testDetailsOpen.value = false
    testError.value = error?.message || 'Protection check failed.'
  } finally {
    testBusy.value = false
  }
}

const WAF_GROUP_BY_ITEM = { 'waf-access': 'access', 'waf-rate': 'rate', 'waf-request': 'request' }
const WAF_GROUP_NOUN = { access: 'access control', rate: 'rate limit', request: 'request filter' }
const activeWafGroup = computed(() => WAF_GROUP_BY_ITEM[activeItem.value] || '')
const activeWafNoun = computed(() => WAF_GROUP_NOUN[activeWafGroup.value] || 'WAF')

// off: nothing to edit yet · shared: predefined pack, fork first · custom: editable
const wafRulesState = computed(() => {
  if (!props.site?.wafId || activeKey.value === PROTECTION_KEYS.OFF) return 'off'
  return needsForkForAdvanced.value ? 'shared' : 'custom'
})

const sharedProfileTitle = computed(() => `${wafLevelShort.value} is a shared profile`)

const activeShieldSection = computed(() =>
  activeItem.value.startsWith('shield-') && activeItem.value !== 'shield-setup'
    ? activeItem.value.slice('shield-'.length)
    : 'protection',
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
    const result = await fetchSecurityRuleTypes({ siteId: props.siteId, range: '24h' }, blocked)
    const rows = !result?.preview && Array.isArray(result?.data) ? result.data : []
    const top = [...rows].sort((a, b) => Number(b.count || 0) - Number(a.count || 0))[0] || null
    topWafRule.value = top ? { label: top.label || top.ruleType, count: Number(top.count || 0) } : null
    statusError.value = ''
  } catch {
    blockedTotal.value = 0
    topWafRule.value = null
    statusError.value = ''
  }
}

const loadShieldSummary = async () => {
  if (!props.siteId) return
  try {
    const summary = await fetchShieldDecisionSummary(props.siteId)
    shieldSummary.value = summary && typeof summary === 'object' ? summary : {}
  } catch {
    shieldSummary.value = {}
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
    activeItem.value = 'waf-access'
    return
  }
  busy.value = true
  try {
    const updated = await ensureEditablePack()
    activeItem.value = 'waf-access'
    advancedKey.value += 1
    notifySuccess(TITLE, 'Custom protection pack ready for this site.')
    // ensureEditablePack already emitted when a fork happened.
    if (updated && String(updated.wafId || '') === String(props.site?.wafId || '')) {
      emit('updated', updated)
    }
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
    if (updated && String(updated.wafId || '') === String(props.site?.wafId || '')) {
      emit('updated', updated)
    }
  } catch (error) {
    notifyError(TITLE, error?.message || 'Could not customize WAF for this site.')
  } finally {
    busy.value = false
  }
}

const setStatus = (rule, enabled) => ({
  ...rule,
  status: enabled ? 'ENABLE' : 'DISABLE',
})

const settleAll = async (tasks) => {
  const results = await Promise.allSettled(tasks)
  const rejected = results.find((item) => item.status === 'rejected')
  if (rejected) throw rejected.reason
}

const applyIntents = async () => {
  const seq = ++intentsSaveSeq
  const run = async () => {
    if (seq !== intentsSaveSeq) return
    busy.value = true
    try {
      await ensureEditablePack()
      if (seq !== intentsSaveSeq) return

      const behavior = blockStyleToBehavior(intents.blockStyle)
      const writeScope = { siteId: props.siteId }
      const [antiCc, second, response, geo] = await Promise.all([
        fetchAntiCcRules(writeScope),
        fetchSecondRules(writeScope),
        fetchResponseRules(writeScope),
        fetchGeoRules(writeScope),
      ])
      if (seq !== intentsSaveSeq) return

      const updates = []
      const antiList = asList(antiCc)
      const secondList = asList(second)
      const responseList = asList(response)
      const geoList = asList(geo)

      for (const rule of antiList) {
        updates.push(
          updateAntiCcRule(
            writeScope,
            rule.id,
            setStatus(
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
            ),
          ),
        )
      }
      if (!antiList.length && intents.floodProtection) {
        updates.push(
          createAntiCcRule(writeScope, {
            url: '/*',
            method: 'GET, POST',
            threshold: 120,
            window: 10,
            action: intents.challengeBots ? 'Challenge' : 'Return Code',
            behavior,
            status: 'ENABLE',
          }),
        )
      }

      for (const rule of secondList) {
        updates.push(
          updateSecondRule(
            writeScope,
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
      if (!secondList.length && intents.floodProtection) {
        updates.push(
          createSecondRule(writeScope, {
            url: '/*',
            requestCount: 40,
            burst: 10,
            behavior,
            status: 'ENABLE',
          }),
        )
      }

      for (const rule of responseList) {
        const isScanner = String(rule.responseCode) === '404' || String(rule.responseCode) === '401'
        updates.push(
          updateResponseRule(
            writeScope,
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
      if (!responseList.some((rule) => String(rule.responseCode) === '404') && intents.scannerProtection) {
        updates.push(
          createResponseRule(writeScope, {
            url: '/*',
            responseCode: '404',
            time: 60,
            responseCount: 30,
            behavior,
            status: 'ENABLE',
          }),
        )
      }

      if (geoList.length) {
        for (const rule of geoList) {
          updates.push(
            updateGeoRule(
              writeScope,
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
          createGeoRule(writeScope, {
            country: 'China, Russia, Iran, North Korea',
            url: '/*',
            behavior,
            operation: 'BLACK',
            status: 'ENABLE',
          }),
        )
      }

      await settleAll(updates)
      if (seq !== intentsSaveSeq) return
      notifySuccess(TITLE, 'Protection tuning saved.')
      await loadIntents()
    } catch (error) {
      if (seq !== intentsSaveSeq) return
      notifyError(TITLE, error?.message || 'Could not update protection settings.')
      await loadIntents()
    } finally {
      if (seq === intentsSaveSeq) busy.value = false
    }
  }

  intentsSaveChain = intentsSaveChain.then(run, run)
  await intentsSaveChain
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
  await Promise.all([loadProfiles(), loadStatus(), loadIntents(), loadShield(), loadShieldSummary()])
}

watch(
  () => [props.siteId, props.site?.wafId, props.site?.wafName],
  () => {
    void refresh()
  },
)

watch(
  () => props.focusShield,
  (focus) => {
    if (focus) void scrollToShield()
  },
)

onMounted(async () => {
  await refresh()
  if (props.focusShield) await scrollToShield()
})

defineExpose({ refresh })
</script>

<style scoped>
/* Layout follows the Delivery tab: cfg-head, then the shared cfg-subnav on the
   left and the active page on the right. Only page internals are styled here. */
.protect {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.protect-head__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.protect-head__actions .cfg-btn {
  text-decoration: none;
}

.protect-saving {
  font-size: 12px;
  color: var(--app-text-muted);
}

/* Group label carries the live state of that layer (WAF level / Shield status). */
.protect-nav__label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.protect-nav__state {
  font-weight: 650;
  letter-spacing: 0.04em;
  color: var(--app-text-muted);
  white-space: nowrap;
}

.protect-nav__state.is-on {
  color: var(--dorian-viper-400, var(--app-accent));
}

.protect-nav__state.is-warn {
  color: var(--dorian-warn, #e0a83f);
}

.protect-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  container-type: inline-size;
  container-name: protect;
}

.protect-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
}

.protect-addon-cta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
  padding: 12px 14px;
  border: 1px solid var(--app-border);
  border-radius: 10px;
  background: var(--app-surface-muted);
}

.protect-addon-cta p {
  margin: 0;
  font-size: 13px;
  color: var(--app-text-muted);
}

.protect-addon-cta strong {
  display: block;
  color: var(--app-text);
}

.protect-addon-cta .primary-btn {
  flex: none;
  text-decoration: none;
}

.protect-muted {
  margin: 0;
  font-size: 12.5px;
  color: var(--app-text-muted);
}

.protect-warn {
  color: var(--dorian-warn, #e0a83f) !important;
}

.num {
  font-family: var(--font-num);
  font-variant-numeric: tabular-nums;
}

/* Metric, section, detail and pill styles mirror the site Overview tab
   (SiteSettingsView) so both overviews read as one system. */
.cfg-metrics {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.cfg-metric {
  --metric-accent: var(--dorian-viper-400, #3fbd85);
  position: relative;
  min-width: 0;
  padding: 13px 14px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
  overflow: hidden;
}

.cfg-metric--idle { --metric-accent: var(--app-text-muted); }
.cfg-metric--warn { --metric-accent: var(--dorian-warn, #e0a83f); }

.cfg-metric__label {
  display: flex;
  align-items: center;
  gap: 7px;
  font-size: 10px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--app-text-muted);
  font-weight: 650;
}

.cfg-metric__label::before {
  content: none;
}

.cfg-metric__value {
  display: block;
  margin-top: 8px;
  font-size: 1.35rem;
  font-weight: 650;
  color: var(--app-heading);
  letter-spacing: -0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cfg-metric__value--sm {
  font-size: 1rem;
  line-height: 1.75;
}

.cfg-metric__hint {
  display: block;
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--app-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cfg-sections {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  align-items: start;
}

.cfg-section {
  min-width: 0;
  padding: 14px 16px 16px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface-muted);
}

.cfg-section--wide {
  grid-column: 1 / -1;
}

.cfg-section__head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 14px;
  padding-bottom: 12px;
  border-bottom: 0.5px solid var(--app-border);
}

.cfg-section__head > div:first-child {
  flex: 1 1 200px;
  min-width: 0;
}

.cfg-section__head h3 {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 650;
  color: var(--app-heading);
}

.cfg-section__head p {
  margin: 0;
  font-size: 12.5px;
  color: var(--app-text-muted);
  line-height: 1.4;
}

.cfg-detail-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 16px;
}

.cfg-detail {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.cfg-detail__label {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.cfg-detail__value {
  font-size: 13px;
  color: var(--app-heading);
  word-break: break-word;
}

.cfg-detail__link {
  color: var(--dorian-viper-400, var(--app-accent));
  font-weight: 600;
  text-decoration: none;
}

.cfg-detail__link:hover {
  text-decoration: underline;
}

.cfg-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 650;
  font-family: var(--font-num);
  border: 0.5px solid transparent;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.cfg-pill--muted {
  color: var(--app-text-muted);
  background: rgba(139, 151, 143, 0.1);
  border-color: rgba(139, 151, 143, 0.2);
}

.cfg-pill.on {
  color: var(--dorian-viper-400, #3fbd85);
  background: rgba(46, 158, 108, 0.12);
  border-color: rgba(46, 158, 108, 0.26);
}

.cfg-pill.is-pending {
  color: var(--dorian-warn, #e0a83f);
  background: rgba(224, 168, 63, 0.12);
  border-color: rgba(224, 168, 63, 0.26);
}

/* On / Off values in the overview detail grids. */
.protect-state {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  color: var(--app-text-muted);
}

.protect-state::before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--app-text-muted) 55%, transparent);
}

.protect-state.is-on {
  color: var(--app-heading);
}

.protect-state.is-on::before {
  background: var(--dorian-viper-400, var(--app-accent));
}

/* Banners (same look as the Shield panel banners). */
.protect-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 0;
  padding: 10px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted);
  color: var(--app-text);
  font-size: 12.5px;
  line-height: 1.4;
}

.protect-banner strong {
  color: var(--app-heading);
  font-weight: 650;
}

.protect-banner--warn {
  border-color: color-mix(in srgb, var(--dorian-warn, #c9a24a) 45%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-warn, #c9a24a) 10%, transparent);
  color: var(--app-heading);
}

.protect-banner__action {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: var(--dorian-viper-400, var(--app-accent));
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
}

.protect-banner__action:hover,
.protect-banner__action:focus-visible {
  text-decoration: underline;
}

/* Single-choice lists (security level, service type). */
.protect-options,
.protect-toggles {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

/* Full-width add-on card: profiles side by side instead of a narrow stack. */
.cfg-section--wide .protect-options {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
}

.cfg-section--wide .cfg-section__head p {
  max-width: 72ch;
}

.protect-option,
.protect-toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 56px;
  margin: 0;
  padding: 9px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface);
  color: var(--app-text);
  font: inherit;
  text-align: left;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.protect-option {
  cursor: pointer;
}

.protect-option:hover:not(:disabled):not(.is-active) {
  border-color: var(--app-border-strong);
}

.protect-option:disabled {
  cursor: not-allowed;
}

.protect-option:disabled:not(.is-active) {
  opacity: 0.55;
}

.protect-option.is-active,
.protect-toggle.is-on {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 35%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 6%, var(--app-surface));
}

.protect-option__radio {
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  border: 1.5px solid var(--app-border-strong);
  display: grid;
  place-items: center;
}

.protect-option.is-active .protect-option__radio {
  border-color: var(--dorian-viper-400, var(--app-accent));
}

.protect-option.is-active .protect-option__radio::after {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--dorian-viper-400, var(--app-accent));
}

.protect-option__copy,
.protect-toggle__copy {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.protect-option__copy strong,
.protect-toggle__copy strong {
  font-size: 13px;
  font-weight: 650;
  color: var(--app-heading);
}

.protect-toggle__copy strong {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.protect-option__copy small,
.protect-toggle__copy small {
  font-size: 12px;
  line-height: 1.4;
  color: var(--app-text-muted);
}

.protect-option__tag {
  flex: none;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-size: 11px;
  font-weight: 650;
  color: var(--dorian-viper-400, #3fbd85);
  background: rgba(46, 158, 108, 0.14);
  border: 0.5px solid rgba(46, 158, 108, 0.28);
  white-space: nowrap;
}

.protect-option__tag--plain {
  color: var(--app-text-muted);
  background: transparent;
  border-color: var(--app-border);
}

/* Overview shortcuts. */
.protect-tasks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.protect-task {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  margin: 0;
  padding: 9px 12px 9px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface);
  color: var(--app-text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
}

.protect-task:hover {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 35%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 6%, var(--app-surface));
}

.protect-task__copy {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.protect-task__copy strong {
  font-size: 13px;
  font-weight: 600;
  color: var(--app-heading);
}

.protect-task__copy small {
  font-size: 11.5px;
  color: var(--app-text-muted);
}

.protect-task__arrow {
  flex: none;
  width: 14px;
  height: 14px;
  color: var(--app-text-muted);
}

.protect-task:hover .protect-task__arrow {
  color: var(--dorian-viper-400, var(--app-accent));
}

/* Switch rows (quick settings, edge protections). */
.protect-toggles.is-disabled .protect-toggle,
.protect-toggle.is-locked {
  opacity: 0.55;
}

.protect-toggle__tune {
  flex: none;
  border: 0;
  padding: 4px 2px;
  background: transparent;
  color: var(--dorian-viper-400, var(--app-accent));
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.protect-toggle__tune:hover {
  text-decoration: underline;
}

.protect-switch {
  position: relative;
  flex: none;
  width: 42px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--app-text-muted) 28%, transparent);
  cursor: pointer;
  transition: background 0.15s ease;
}

.protect-switch[aria-checked='true'] {
  background: var(--dorian-viper-400, var(--app-accent));
}

.protect-switch:disabled {
  cursor: not-allowed;
}

.protect-switch__thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 2px color-mix(in srgb, #000 22%, transparent);
  transition: transform 0.15s ease;
}

.protect-switch[aria-checked='true'] .protect-switch__thumb {
  transform: translateX(18px);
}

.protect-toggle .segment-toggle {
  flex: none;
}

.protect-toggle .segment-btn {
  font-family: inherit;
  cursor: pointer;
}

.protect-toggle .segment-btn:disabled {
  cursor: not-allowed;
}

.protect-test-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.protect-test-block {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 14px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface, color-mix(in srgb, var(--app-surface, #111) 72%, transparent));
}

.protect-test-block h4 {
  margin: 0;
  font-size: 12px;
  font-weight: 650;
  color: var(--app-heading);
}

.protect-test-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px 12px;
}

.protect-test-grid--3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.protect-test-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  font-size: 11px;
  font-weight: 600;
  color: var(--app-text-muted);
}

.protect-test-field--full {
  grid-column: 1 / -1;
}

.protect-test-input {
  width: 100%;
  min-height: 36px;
  padding: 7px 11px;
  border: 0.5px solid var(--app-border);
  border-radius: 9px;
  background: var(--app-surface-solid, var(--app-surface, transparent));
  color: var(--app-heading);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
}

.protect-test-input:focus {
  outline: none;
  border-color: var(--app-accent);
  box-shadow: 0 0 0 3px var(--app-accent-soft, color-mix(in srgb, var(--app-accent) 18%, transparent));
}

.protect-test-actions,
.protect-test-dialog__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.protect-test-overlay {
  position: fixed;
  inset: 0;
  z-index: 1200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(15, 23, 42, 0.45);
}

.protect-test-dialog {
  display: flex;
  flex-direction: column;
  width: min(520px, 100%);
  max-height: min(88vh, 760px);
  overflow: hidden;
  border: 1px solid var(--app-border);
  border-radius: 18px;
  background: var(--app-surface-solid, var(--app-surface, #111));
  box-shadow: 0 24px 48px var(--app-shadow, rgba(0, 0, 0, 0.28));
}

.protect-test-dialog__head,
.protect-test-dialog__foot {
  flex: none;
  padding: 18px 20px;
}

.protect-test-dialog__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.protect-test-dialog__head h3 {
  margin: 0 0 4px;
  font-size: 17px;
  font-weight: 650;
  color: var(--app-heading);
}

.protect-test-dialog__head code {
  display: block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 12px;
  color: var(--app-text-muted);
}

.protect-test-close {
  flex: none;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: var(--radius-lg);
  background: transparent;
  color: var(--app-text-muted);
  font-size: 16px;
  line-height: 1;
  cursor: pointer;
}

.protect-test-close:hover {
  background: color-mix(in srgb, var(--app-text-muted) 12%, transparent);
  color: var(--app-heading);
}

.protect-test-dialog__body {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  padding: 0 20px 8px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.protect-test-dialog__foot {
  border-top: 1px solid var(--app-border);
  justify-content: flex-end;
}

.protect-test-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 22px 16px 20px;
  border-radius: var(--radius-xl);
  text-align: center;
}

.protect-test-hero.is-allow,
.protect-test-hero.is-off {
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 12%, transparent);
}

.protect-test-hero.is-block {
  background: color-mix(in srgb, var(--dorian-danger, #e85d5d) 12%, transparent);
}

.protect-test-hero__status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 108px;
  min-height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #fff;
}

.protect-test-hero.is-allow .protect-test-hero__status,
.protect-test-hero.is-off .protect-test-hero__status {
  background: var(--dorian-viper-400, var(--app-accent));
}

.protect-test-hero.is-block .protect-test-hero__status {
  background: var(--dorian-danger, #e85d5d);
}

.protect-test-hero p {
  margin: 0;
  font-size: 14px;
  font-weight: 550;
  color: var(--app-heading);
}

.protect-test-layers-mini {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.protect-test-layer-mini {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--app-border);
  background: var(--app-surface-muted, transparent);
}

.protect-test-layer-mini__name {
  font-size: 13px;
  font-weight: 600;
  color: var(--app-heading);
}

.protect-test-layer-mini__status {
  font-size: 11px;
  font-weight: 750;
  letter-spacing: 0.04em;
}

.protect-test-layer-mini.is-allow .protect-test-layer-mini__status,
.protect-test-layer-mini.is-off .protect-test-layer-mini__status {
  color: var(--dorian-viper-400, var(--app-accent));
}

.protect-test-layer-mini.is-block .protect-test-layer-mini__status {
  color: var(--dorian-danger, #e85d5d);
}

.protect-test-why {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.protect-test-why > header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
}

.protect-test-why > header h4 {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  color: var(--app-heading);
}

.protect-test-why > header p {
  margin: 0;
  font-size: 12px;
  color: var(--app-text-muted);
}

.protect-test-why-card {
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  border: 1px solid color-mix(in srgb, var(--dorian-danger, #e85d5d) 28%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-danger, #e85d5d) 6%, transparent);
}

.protect-test-why--pass > header h4 {
  color: var(--app-heading);
}

.protect-test-why-card--pass {
  border-color: color-mix(in srgb, var(--app-accent) 28%, var(--app-border));
  background: color-mix(in srgb, var(--app-accent) 6%, transparent);
}

.protect-test-why-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 8px;
}

.protect-test-why-card__top > strong,
.protect-test-why-card > strong {
  display: block;
  font-size: 13px;
  color: var(--app-heading);
}

.protect-test-why-card > strong {
  margin-bottom: 8px;
}

.protect-test-why-card__top .cfg-btn {
  flex: none;
  padding: 4px 10px;
  font-size: 12px;
}

.protect-test-why-card dl {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.protect-test-why-card dl > div {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  gap: 8px;
  align-items: start;
}

.protect-test-why-card dt {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--app-text-muted);
  padding-top: 1px;
}

.protect-test-why-card dd {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--app-text);
}

.protect-test-details-panel {
  border-top: 1px solid var(--app-border);
  padding-top: 4px;
}

.protect-test-details-toggle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  justify-content: space-between;
  padding: 10px 2px;
  border: none;
  background: transparent;
  color: var(--app-heading);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.protect-test-details-toggle svg {
  width: 16px;
  height: 16px;
  color: var(--app-text-muted);
}

.protect-test-details-toggle:hover {
  color: var(--app-accent);
}

.protect-test-details {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 0 0 8px;
}

.protect-test-context {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}

.protect-test-context > div {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted, transparent);
}

.protect-test-context span {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.protect-test-context strong {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--app-heading);
}

.protect-test-group h5,
.protect-test-notes-box h5 {
  margin: 0 0 8px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.protect-test-matches {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.protect-test-matches li {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: 10px;
  align-items: start;
  padding: 8px 10px;
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted, color-mix(in srgb, var(--app-surface, #111) 88%, transparent));
}

.protect-test-matches strong {
  display: block;
  font-size: 12.5px;
  color: var(--app-heading);
}

.protect-test-matches small {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--app-text-muted);
}

.protect-test-meta {
  color: var(--app-text) !important;
}

.protect-test-outcome {
  display: inline-flex;
  align-items: center;
  min-height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  background: color-mix(in srgb, var(--app-text-muted) 14%, transparent);
  color: var(--app-text-muted);
}

.protect-test-outcome.is-block {
  background: color-mix(in srgb, var(--dorian-danger, #e85d5d) 16%, transparent);
  color: var(--dorian-danger, #e85d5d);
}

.protect-test-outcome.is-allow {
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 16%, transparent);
  color: var(--dorian-viper-400, var(--app-accent));
}

.protect-test-outcome.is-conditional,
.protect-test-outcome.is-dry_run {
  background: color-mix(in srgb, var(--dorian-warn, #d4a017) 16%, transparent);
  color: var(--dorian-warn, #d4a017);
}

.protect-test-notes-box {
  padding: 12px 14px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted, transparent);
}

.protect-test-notes-box ul {
  margin: 0;
  padding-left: 16px;
  color: var(--app-text-muted);
  font-size: 12.5px;
  line-height: 1.45;
}

@media (max-width: 520px) {
  .protect-test-layers-mini,
  .protect-test-context {
    grid-template-columns: 1fr;
  }
}

@container protect (max-width: 820px) {
  .protect-test-grid,
  .protect-test-grid--3 {
    grid-template-columns: 1fr;
  }

  .protect-test-field--full {
    grid-column: auto;
  }
}

/* Empty states for WAF rule pages (uses the shared cfg-subpanel__empty box). */
.protect-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 280px;
  padding: 32px 16px;
  text-align: center;
  color: var(--app-text-muted);
}

.protect-empty h4 {
  margin: 0;
  font-size: 15px;
  font-weight: 650;
  color: var(--app-heading);
}

.protect-empty p {
  margin: 0;
  max-width: 34rem;
  font-size: 12.5px;
  line-height: 1.5;
}

.protect-empty .cfg-btn {
  margin-top: 14px;
}

/* The content column, not the viewport, decides when cards stack. */
@container protect (max-width: 820px) {
  .cfg-sections {
    grid-template-columns: 1fr;
  }

  .cfg-section--wide {
    grid-column: auto;
  }

  .protect-tasks {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container protect (max-width: 640px) {
  .cfg-metrics {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container protect (max-width: 400px) {
  .cfg-metrics,
  .cfg-detail-grid,
  .protect-tasks {
    grid-template-columns: 1fr;
  }

  .protect-toggle--wrap {
    flex-wrap: wrap;
  }

  .protect-toggle--wrap .protect-toggle__copy {
    flex-basis: 100%;
  }
}
</style>
