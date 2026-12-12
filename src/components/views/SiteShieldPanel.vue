<template>
  <div class="cfg-subpanel shield-panel">

    <div :class="hideNav ? 'shield-body' : 'cfg-subpanel__body'">
      <nav v-if="!hideNav" class="cfg-subnav" aria-label="Shield sections">
        <div class="cfg-subnav__group">
          <p class="cfg-subnav__group-label">Configure</p>
          <button
            v-for="item in navItems"
            :key="item.id"
            type="button"
            class="cfg-subnav__item"
            :class="{ active: activeSection === item.id }"
            @click="activeSection = item.id"
          >
            <span class="cfg-subnav__item-icon" aria-hidden="true">
              <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <template v-if="item.id === 'protection'"><path d="M12 3l7.5 3v5.5c0 4.4-3.2 8.3-7.5 9.5-4.3-1.2-7.5-5.1-7.5-9.5V6L12 3z" /></template>
                <template v-else-if="item.id === 'access'"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></template>
                <template v-else-if="item.id === 'sharing'"><path d="M16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM8 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 13a5 5 0 0 0-4.5 2.7M8 13a5 5 0 0 1 4.5-2.7" /></template>
                <template v-else><rect x="4" y="5" width="16" height="14" rx="2" /><path d="M8 9h8M8 12h5" /></template>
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
        <!-- Protection -->
        <template v-if="activeSection === 'protection'">
          <div v-if="!form" class="shield-empty">Loading…</div>
          <form v-else class="shield-form" @submit.prevent="saveSettings">
            <section class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Attack</span>
                    <InfoHint
                      wide
                      :text="ATTACK_HELP"
                      aria-label="Attack help"
                    />
                  </h5>
                  <p>Arms stricter blocking when request rate spikes. Existing connections stay open.</p>
                  <p class="shield-note">
                    While armed, IPs new to this site may send 60 requests per 10 s; visitors who
                    already had answers are not limited. Start, peaks and end raise an alarm.
                    L7 Guard (Edge settings) still runs per edge on top.
                  </p>
                </div>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Mode</span>
                <InfoHint wide :text="ATTACK_MODE_HELP" aria-label="Attack mode help" />
              </p>
              <div class="shield-seg" role="group" aria-label="Attack mode">
                <button
                  v-for="mode in attackModes"
                  :key="mode.id"
                  type="button"
                  class="shield-seg__opt"
                  :class="{ active: form.attackMode === mode.id }"
                  :title="mode.hint"
                  @click="form.attackMode = mode.id"
                >
                  {{ mode.label }}
                </button>
              </div>
              <div class="shield-grid">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Threshold / min</span>
                    <InfoHint wide :text="ATTACK_THRESHOLD_HELP" aria-label="Threshold help" />
                  </span>
                  <input v-model.number="form.attackThresholdRpm" type="number" min="100" step="100" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>× baseline</span>
                    <InfoHint wide :text="ATTACK_BASELINE_HELP" aria-label="Baseline multiple help" />
                  </span>
                  <input v-model.number="form.attackMultiple" type="number" min="1" step="0.5" />
                </label>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Smart detection</span>
                <InfoHint wide :text="SMART_DETECTION_HELP" aria-label="Smart detection help" />
              </p>
              <div class="shield-seg" role="group" aria-label="Smart detection">
                <button
                  v-for="mode in smartModes"
                  :key="mode.id"
                  type="button"
                  class="shield-seg__opt"
                  :class="{ active: form.smartMode === mode.id }"
                  :title="mode.hint"
                  @click="form.smartMode = mode.id"
                >
                  {{ mode.label }}
                </button>
              </div>
            </section>

            <section class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Network</span>
                    <InfoHint wide :text="NETWORK_HELP" aria-label="Network help" />
                  </h5>
                  <p>Block scanners and unwanted network types before they reach your origin.</p>
                </div>
              </div>
              <div class="shield-toggle-list">
                <div class="shield-toggle" :class="{ 'is-on': form.scanTrapEnabled }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Scan traps</span>
                      <InfoHint wide :text="SCAN_TRAPS_HELP" aria-label="Scan traps help" />
                    </strong>
                    <small>Ban /.env and common scanner paths</small>
                  </div>
                  <div class="shield-toggle__side">
                    <label class="shield-field shield-field--inline" :class="{ 'is-dimmed': !form.scanTrapEnabled }">
                      <span class="info-hint-heading">
                        <span>Ban (min)</span>
                        <InfoHint wide :text="SCAN_TRAP_BAN_HELP" aria-label="Scan trap ban minutes help" />
                      </span>
                      <input
                        v-model.number="form.scanTrapBanMinutes"
                        type="number"
                        min="1"
                        :disabled="!form.scanTrapEnabled"
                      />
                    </label>
                    <button
                      type="button"
                      class="shield-switch"
                      role="switch"
                      :aria-checked="form.scanTrapEnabled ? 'true' : 'false'"
                      aria-label="Scan traps"
                      @click="form.scanTrapEnabled = !form.scanTrapEnabled"
                    >
                      <span class="shield-switch__thumb" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div class="shield-toggle" :class="{ 'is-on': form.denyDirectIp }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Deny direct IP</span>
                      <InfoHint wide :text="DENY_DIRECT_IP_HELP" aria-label="Deny direct IP help" />
                    </strong>
                    <small>Refuse requests with bare-IP Host headers</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.denyDirectIp ? 'true' : 'false'"
                    aria-label="Deny direct IP"
                    @click="form.denyDirectIp = !form.denyDirectIp"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Block net types</span>
                <InfoHint wide :text="BLOCK_NET_TYPES_HELP" aria-label="Block net types help" />
              </p>
              <div class="shield-toggle-list">
                <div class="shield-toggle" :class="{ 'is-on': form.blockVpn }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>VPN</span>
                      <InfoHint wide :text="BLOCK_VPN_HELP" aria-label="Block VPN help" />
                    </strong>
                    <small>Block known VPN exit nodes</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.blockVpn ? 'true' : 'false'"
                    aria-label="Block VPN"
                    @click="form.blockVpn = !form.blockVpn"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <div class="shield-toggle" :class="{ 'is-on': form.blockTor }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Tor</span>
                      <InfoHint wide :text="BLOCK_TOR_HELP" aria-label="Block Tor help" />
                    </strong>
                    <small>Block Tor exit relays</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.blockTor ? 'true' : 'false'"
                    aria-label="Block Tor"
                    @click="form.blockTor = !form.blockTor"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <div class="shield-toggle" :class="{ 'is-on': form.blockDatacenter }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Datacenter</span>
                      <InfoHint wide :text="BLOCK_DATACENTER_HELP" aria-label="Block datacenter help" />
                    </strong>
                    <small>Block hosting / cloud ASN ranges</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.blockDatacenter ? 'true' : 'false'"
                    aria-label="Block datacenter"
                    @click="form.blockDatacenter = !form.blockDatacenter"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>ASN</span>
                <InfoHint wide :text="ASN_HELP" aria-label="ASN lists help" />
              </p>
              <div class="shield-grid">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Allow</span>
                    <InfoHint wide :text="ASN_ALLOW_HELP" aria-label="ASN allow help" />
                  </span>
                  <input v-model="asnAllowText" type="text" placeholder="AS64500, AS64501" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Deny</span>
                    <InfoHint wide :text="ASN_DENY_HELP" aria-label="ASN deny help" />
                  </span>
                  <input v-model="asnDenyText" type="text" placeholder="AS13335" />
                </label>
              </div>
            </section>

            <section class="shield-card shield-card--full">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Filters</span>
                    <InfoHint wide :text="FILTERS_HELP" aria-label="Filters help" />
                  </h5>
                  <p>Match User-Agent, path, or query. Start with dry-run, then enforce.</p>
                </div>
              </div>
              <div class="shield-toolbar">
                <select v-model="newFilter.matchField" aria-label="Match field" :title="FILTER_FIELD_HINT">
                  <option value="user_agent">User-Agent</option>
                  <option value="referrer">Referrer</option>
                  <option value="path">Path</option>
                  <option value="query">Query</option>
                  <option value="method">Method</option>
                  <option value="empty_ua">Empty UA</option>
                </select>
                <select
                  v-model="newFilter.matchOp"
                  :disabled="newFilter.matchField === 'empty_ua'"
                  aria-label="Match op"
                  :title="FILTER_OP_HINT"
                >
                  <option value="regex">Regex</option>
                  <option value="equals">Equals</option>
                  <option value="contains">Contains</option>
                  <option value="empty">Empty</option>
                </select>
                <input
                  v-model="newFilter.matchValue"
                  type="text"
                  placeholder="Pattern"
                  :disabled="newFilter.matchField === 'empty_ua' || newFilter.matchOp === 'empty'"
                />
                <div class="shield-switch-inline" :class="{ 'is-on': newFilter.dryRun }">
                  <span class="info-hint-heading">
                    <span>Dry-run</span>
                    <InfoHint wide :text="DRY_RUN_HELP" aria-label="Dry-run help" />
                  </span>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="newFilter.dryRun ? 'true' : 'false'"
                    aria-label="Dry-run"
                    @click="newFilter.dryRun = !newFilter.dryRun"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <button type="button" class="cfg-btn cfg-btn--primary" :disabled="addingFilter" @click="addFilter">
                  {{ addingFilter ? '…' : 'Add' }}
                </button>
              </div>
              <ul v-if="filters.length" class="shield-row-list">
                <li v-for="rule in filters" :key="rule.id">
                  <div>
                    <strong>{{ rule.name || rule.matchField }}</strong>
                    <span>
                      {{ rule.matchField }} {{ rule.matchOp }}
                      <template v-if="rule.matchValue"> {{ rule.matchValue }}</template>
                      · {{ rule.dryRun ? 'dry-run' : 'enforce' }}
                    </span>
                  </div>
                  <div class="shield-row-actions">
                    <button type="button" class="cfg-btn cfg-btn--sm" @click="toggleFilterDryRun(rule)">
                      {{ rule.dryRun ? 'Enforce' : 'Dry-run' }}
                    </button>
                    <button type="button" class="cfg-btn cfg-btn--sm cfg-btn--danger" @click="removeFilter(rule.id)">Delete</button>
                  </div>
                </li>
              </ul>
              <p v-else class="shield-hint">None yet.</p>
            </section>

            <div class="shield-actions">
              <button type="submit" class="cfg-btn cfg-btn--primary" :disabled="saving">
                {{ saving ? 'Saving…' : 'Save' }}
              </button>
            </div>
          </form>
        </template>

        <!-- Access -->
        <!-- gate: access mode (general rule) · access: Xtream limits and user blocks -->
        <template v-else-if="activeSection === 'access' || activeSection === 'gate'">
          <div v-if="!form" class="shield-empty">Loading…</div>
          <form v-else class="shield-form" @submit.prevent="saveSettings">
            <section v-if="activeSection === 'gate'" class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Gate</span>
                    <InfoHint wide :text="GATE_HELP" aria-label="Gate help" />
                  </h5>
                  <p>Who can get through. Maintenance returns 503 to normal clients.</p>
                </div>
              </div>
              <div class="shield-related">
                <p>
                  <strong>Related to WAF.</strong>
                  Whitelist-only uses the IP list from WAF → Access control → Whitelist. Edit the list there; this switch only locks the gate.
                </p>
                <button type="button" class="shield-related__action" @click="goProtect('waf-access')">
                  Open WAF whitelist
                </button>
              </div>
              <div class="shield-toggle-list">
                <div class="shield-toggle" :class="{ 'is-on': form.whitelistOnly }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Whitelist only</span>
                      <InfoHint wide :text="WHITELIST_ONLY_HELP" aria-label="Whitelist only help" />
                    </strong>
                    <small>Gate lock — uses the WAF whitelist IPs</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.whitelistOnly ? 'true' : 'false'"
                    aria-label="Whitelist only"
                    @click="form.whitelistOnly = !form.whitelistOnly"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <div class="shield-toggle" :class="{ 'is-on': form.maintenanceMode }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Maintenance</span>
                      <InfoHint wide :text="MAINTENANCE_HELP" aria-label="Maintenance help" />
                    </strong>
                    <small>Show maintenance message (503) to visitors</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.maintenanceMode ? 'true' : 'false'"
                    aria-label="Maintenance"
                    @click="form.maintenanceMode = !form.maintenanceMode"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <label class="shield-field" :class="{ 'is-dimmed': !form.maintenanceMode }">
                <span class="info-hint-heading">
                  <span>Message</span>
                  <InfoHint wide :text="MAINTENANCE_MESSAGE_HELP" aria-label="Maintenance message help" />
                </span>
                <textarea
                  v-model="form.maintenanceMessage"
                  rows="2"
                  :disabled="!form.maintenanceMode"
                  placeholder="We’ll be back shortly."
                />
              </label>
            </section>

            <section v-if="activeSection === 'access'" class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Limits &amp; auto-ban</span>
                    <InfoHint wide :text="LIMITS_AUTO_BAN_HELP" aria-label="Limits and auto-ban help" />
                  </h5>
                  <p>Cap request rate and concurrent connections; auto-ban noisy IPs.</p>
                </div>
              </div>
              <div class="shield-related">
                <p>
                  <strong>Separate from WAF rate limits.</strong>
                  These caps run on Proxy Shield at the edge gate. WAF → Rate limits (Anti-CC, per-second, etc.) is a different layer — both can apply.
                </p>
                <button type="button" class="shield-related__action" @click="goProtect('waf-rate')">
                  Open WAF rate limits
                </button>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Limits</span>
                <InfoHint wide :text="LIMITS_HELP" aria-label="Limits help" />
              </p>
              <div class="shield-grid">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Requests / IP / min</span>
                    <InfoHint wide :text="REQ_PER_IP_HELP" aria-label="Requests per IP help" />
                  </span>
                  <input v-model.number="form.apiLimitPerIpMinute" type="number" min="1" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Concurrent / IP</span>
                    <InfoHint wide :text="CONCURRENT_IP_HELP" aria-label="Concurrent per IP help" />
                  </span>
                  <input v-model.number="form.concurrentStreamsPerIp" type="number" min="0" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Concurrent / account</span>
                    <InfoHint wide :text="CONCURRENT_ACCOUNT_HELP" aria-label="Concurrent per account help" />
                  </span>
                  <input v-model.number="form.concurrentStreamsPerUser" type="number" min="0" />
                </label>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Auto-ban</span>
                <InfoHint wide :text="AUTO_BAN_HELP" aria-label="Auto-ban help" />
              </p>
              <div class="shield-grid">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Hits</span>
                    <InfoHint wide :text="AUTO_BAN_HITS_HELP" aria-label="Auto-ban hits help" />
                  </span>
                  <input v-model.number="form.autoBanHits" type="number" min="1" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Window (min)</span>
                    <InfoHint wide :text="AUTO_BAN_WINDOW_HELP" aria-label="Auto-ban window help" />
                  </span>
                  <input v-model.number="form.autoBanWindowMinutes" type="number" min="1" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Ban (min)</span>
                    <InfoHint wide :text="AUTO_BAN_DURATION_HELP" aria-label="Auto-ban duration help" />
                  </span>
                  <input v-model.number="form.autoBanDurationMinutes" type="number" min="1" />
                </label>
              </div>
            </section>

            <section v-if="activeSection === 'access'" class="shield-card shield-card--full">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>User blocks</span>
                    <InfoHint wide :text="USER_BLOCKS_HELP" aria-label="User blocks help" />
                  </h5>
                  <p>Manually block an account (login username) at the edge gate.</p>
                </div>
              </div>
              <div class="shield-toolbar">
                <input v-model="newBlock.username" type="text" placeholder="Username" />
                <input v-model="newBlock.reason" type="text" placeholder="Reason" />
                <div class="shield-switch-inline" :class="{ 'is-on': newBlock.permanent }">
                  <span class="info-hint-heading">
                    <span>Permanent</span>
                    <InfoHint wide :text="USER_BLOCK_PERMANENT_HELP" aria-label="Permanent block help" />
                  </span>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="newBlock.permanent ? 'true' : 'false'"
                    aria-label="Permanent"
                    @click="newBlock.permanent = !newBlock.permanent"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
                <button type="button" class="cfg-btn cfg-btn--primary" :disabled="blockingUser || !newBlock.username.trim()" @click="addUserBlock">
                  {{ blockingUser ? '…' : 'Block' }}
                </button>
              </div>
              <ul v-if="userBlocks.length" class="shield-row-list">
                <li v-for="block in userBlocks" :key="block.id">
                  <div>
                    <strong>{{ block.username }}</strong>
                    <span>{{ block.permanent ? 'Permanent' : 'Temporary' }}{{ block.reason ? ` · ${block.reason}` : '' }}</span>
                  </div>
                  <button type="button" class="cfg-btn cfg-btn--sm cfg-btn--danger" @click="removeUserBlock(block.id)">Remove</button>
                </li>
              </ul>
              <p v-else class="shield-hint">None yet. Blocks apply as soon as you click Block — no Save needed.</p>
            </section>

            <div class="shield-actions">
              <button type="submit" class="cfg-btn cfg-btn--primary" :disabled="saving">
                {{ saving ? 'Saving…' : 'Save' }}
              </button>
            </div>
          </form>
        </template>

        <!-- Sharing -->
        <template v-else-if="activeSection === 'sharing'">
          <div v-if="!form" class="shield-empty">Loading…</div>
          <form v-else class="shield-form" @submit.prevent="saveSettings">
            <section class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Account sharing</span>
                    <InfoHint wide :text="SHARING_HELP" aria-label="Account sharing help" />
                  </h5>
                  <p>Detect one login used from too many IPs or networks, then alert or close it.</p>
                </div>
              </div>
              <div class="shield-toggle-list">
                <div class="shield-toggle" :class="{ 'is-on': form.sharingEnabled }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Enabled</span>
                      <InfoHint wide :text="SHARING_ENABLED_HELP" aria-label="Sharing enabled help" />
                    </strong>
                    <small>Watch multi-IP / multi-provider sharing</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.sharingEnabled ? 'true' : 'false'"
                    aria-label="Account sharing enabled"
                    @click="form.sharingEnabled = !form.sharingEnabled"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Window</span>
                <InfoHint wide :text="SHARING_WINDOW_HELP" aria-label="Sharing window help" />
              </p>
              <div class="shield-grid" :class="{ 'is-dimmed': !form.sharingEnabled }">
                <label class="shield-field">
                  <span>Window (minutes)</span>
                  <input v-model.number="form.sharingWindowMinutes" type="number" min="1" :disabled="!form.sharingEnabled" />
                </label>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Alert</span>
                <InfoHint wide :text="SHARING_ALERT_HELP" aria-label="Sharing alert help" />
              </p>
              <div class="shield-grid" :class="{ 'is-dimmed': !form.sharingEnabled }">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Alert at IPs</span>
                    <InfoHint wide :text="SHARING_ALERT_IPS_HELP" aria-label="Alert at IPs help" />
                  </span>
                  <input v-model.number="form.sharingAlertIps" type="number" min="1" :disabled="!form.sharingEnabled" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Alert at providers</span>
                    <InfoHint wide :text="SHARING_ALERT_PROVIDERS_HELP" aria-label="Alert at providers help" />
                  </span>
                  <input v-model.number="form.sharingAlertProviders" type="number" min="1" :disabled="!form.sharingEnabled" />
                </label>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Close</span>
                <InfoHint wide :text="SHARING_CLOSE_HELP" aria-label="Sharing close help" />
              </p>
              <div class="shield-grid" :class="{ 'is-dimmed': !form.sharingEnabled }">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Close at IPs</span>
                    <InfoHint wide :text="SHARING_CLOSE_IPS_HELP" aria-label="Close at IPs help" />
                  </span>
                  <input v-model.number="form.sharingCloseIps" type="number" min="1" :disabled="!form.sharingEnabled" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Close at providers</span>
                    <InfoHint wide :text="SHARING_CLOSE_PROVIDERS_HELP" aria-label="Close at providers help" />
                  </span>
                  <input v-model.number="form.sharingCloseProviders" type="number" min="1" :disabled="!form.sharingEnabled" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Close for (hours)</span>
                    <InfoHint wide :text="SHARING_CLOSE_HOURS_HELP" aria-label="Close for hours help" />
                  </span>
                  <input v-model.number="form.sharingCloseHours" type="number" min="1" :disabled="!form.sharingEnabled" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Max reopens</span>
                    <InfoHint wide :text="SHARING_MAX_REOPEN_HELP" aria-label="Max reopens help" />
                  </span>
                  <input v-model.number="form.sharingMaxReopen" type="number" min="0" :disabled="!form.sharingEnabled" />
                </label>
              </div>
            </section>

            <section class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Device-ID scan</span>
                    <InfoHint wide :text="MAC_SCAN_HELP" aria-label="Device-ID scan help" />
                  </h5>
                  <p>Stop device-ID brute force on set-top-box portals (many IDs from one IP).</p>
                </div>
              </div>
              <div class="shield-toggle-list">
                <div class="shield-toggle" :class="{ 'is-on': form.macScanEnabled }">
                  <div class="shield-toggle__copy">
                    <strong class="info-hint-heading">
                      <span>Enabled</span>
                      <InfoHint wide :text="MAC_SCAN_ENABLED_HELP" aria-label="Device-ID scan enabled help" />
                    </strong>
                    <small>Ban IPs cycling through device IDs</small>
                  </div>
                  <button
                    type="button"
                    class="shield-switch"
                    role="switch"
                    :aria-checked="form.macScanEnabled ? 'true' : 'false'"
                    aria-label="Device-ID scan enabled"
                    @click="form.macScanEnabled = !form.macScanEnabled"
                  >
                    <span class="shield-switch__thumb" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div class="shield-grid" :class="{ 'is-dimmed': !form.macScanEnabled }">
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Device IDs / window</span>
                    <InfoHint wide :text="MAC_SCAN_LIMIT_HELP" aria-label="Device IDs per window help" />
                  </span>
                  <input v-model.number="form.macScanLimit" type="number" min="1" :disabled="!form.macScanEnabled" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Window (s)</span>
                    <InfoHint wide :text="MAC_SCAN_WINDOW_HELP" aria-label="Device-ID window help" />
                  </span>
                  <input v-model.number="form.macScanWindowSeconds" type="number" min="1" :disabled="!form.macScanEnabled" />
                </label>
                <label class="shield-field">
                  <span class="info-hint-heading">
                    <span>Ban (min)</span>
                    <InfoHint wide :text="MAC_SCAN_BAN_HELP" aria-label="Device-ID ban minutes help" />
                  </span>
                  <input v-model.number="form.macScanBanMinutes" type="number" min="1" :disabled="!form.macScanEnabled" />
                </label>
              </div>
            </section>

            <section class="shield-card shield-card--full">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Closed users</span>
                    <InfoHint wide :text="CLOSED_USERS_HELP" aria-label="Closed users help" />
                  </h5>
                  <p>Recently closed by sharing rules. Open applies immediately — no Save needed.</p>
                </div>
                <RouterLink
                  class="shield-section__link"
                  :to="{ name: 'shield-analytics', query: siteId ? { siteId: String(siteId) } : {} }"
                >
                  All activity
                </RouterLink>
              </div>
              <ul v-if="closedUsersPreview.length" class="shield-row-list">
                <li v-for="row in closedUsersPreview" :key="row.id">
                  <div>
                    <strong>{{ row.username }}</strong>
                    <span>{{ row.status }} · {{ row.closeCount }} closes · {{ row.reopenCount }} reopens</span>
                  </div>
                  <button
                    v-if="row.status === 'closed'"
                    type="button"
                    class="cfg-btn cfg-btn--sm cfg-btn--primary"
                    @click="reopenClosed(row.id)"
                  >
                    Open
                  </button>
                  <span v-else class="shield-tag">{{ row.status }}</span>
                </li>
              </ul>
              <p v-else class="shield-hint">None yet.</p>
            </section>

            <div class="shield-actions">
              <button type="submit" class="cfg-btn cfg-btn--primary" :disabled="saving">
                {{ saving ? 'Saving…' : 'Save' }}
              </button>
              <RouterLink
                class="cfg-btn"
                :to="{ name: 'shield-analytics', query: siteId ? { siteId: String(siteId) } : {} }"
              >
                Analytics
              </RouterLink>
            </div>
          </form>
        </template>

        <!-- Tools -->
        <template v-else-if="activeSection === 'tools'">
          <div class="shield-form">
            <section class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Ask</span>
                    <InfoHint wide :text="ASK_HELP" aria-label="Ask help" />
                  </h5>
                  <p>Ask what a setting does — read-only, never changes config.</p>
                </div>
              </div>
              <p class="shield-section__label">Try asking</p>
              <div class="shield-seg shield-seg--wrap" role="group" aria-label="Example questions">
                <button
                  v-for="q in askExamples"
                  :key="q"
                  type="button"
                  class="shield-seg__opt"
                  @click="askExample(q)"
                >
                  {{ q }}
                </button>
              </div>
              <div class="shield-toolbar shield-toolbar--ask">
                <input
                  v-model="askQuestion"
                  type="text"
                  placeholder="What is Attack mode?"
                  @keydown.enter.prevent="askAssistant"
                />
                <button type="button" class="cfg-btn cfg-btn--primary" :disabled="asking || !askQuestion.trim()" @click="askAssistant">
                  {{ asking ? '…' : 'Ask' }}
                </button>
              </div>
              <p v-if="askAnswer" class="shield-answer">{{ askAnswer }}</p>
              <p v-else class="shield-hint">Topics: Attack mode, sharing, whitelist-only, maintenance, filters / dry-run, device-ID scans, ASN / VPN, CLI.</p>
            </section>

            <section class="shield-card">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>CLI</span>
                    <InfoHint wide :text="CLI_HELP" aria-label="CLI help" />
                  </h5>
                  <p>Quick status and list commands. Try <code>help</code> first.</p>
                </div>
              </div>
              <p class="shield-section__label info-hint-heading">
                <span>Ready commands</span>
                <InfoHint wide :text="CLI_COMMANDS_HELP" aria-label="Ready commands help" />
              </p>
              <div class="shield-seg shield-seg--wrap" role="group" aria-label="Ready commands">
                <button
                  v-for="cmd in readyCommands"
                  :key="cmd.id"
                  type="button"
                  class="shield-seg__opt"
                  :title="cmd.hint"
                  @click="cliInput = cmd.id; runCLI()"
                >
                  {{ cmd.id }}
                </button>
              </div>
              <pre ref="cliOutEl" class="shield-cli__out">{{ cliTranscript }}</pre>
              <form class="shield-cli__in" @submit.prevent="runCLI">
                <span class="shield-cli__prompt">shield▸</span>
                <input
                  v-model="cliInput"
                  type="text"
                  autocomplete="off"
                  spellcheck="false"
                  placeholder="help"
                  @keydown.up.prevent="cliHistoryUp"
                  @keydown.down.prevent="cliHistoryDown"
                />
                <button type="submit" class="cfg-btn" :disabled="cliBusy">Run</button>
              </form>
            </section>

            <section class="shield-card shield-card--full">
              <div class="shield-card__head">
                <div>
                  <h5 class="info-hint-heading">
                    <span>Backups</span>
                    <InfoHint wide :text="BACKUPS_HELP" aria-label="Backups help" />
                  </h5>
                  <p>Snapshot Shield rules before a big change. Last 30 kept.</p>
                </div>
              </div>
              <div class="shield-actions">
                <button type="button" class="cfg-btn cfg-btn--primary" :disabled="backingUp" @click="makeBackup">
                  {{ backingUp ? '…' : 'Backup now' }}
                </button>
                <button type="button" class="cfg-btn" @click="loadBackups">Refresh</button>
              </div>
              <ul v-if="backups.length" class="shield-row-list">
                <li v-for="b in backups" :key="b.id">
                  <div>
                    <strong>{{ b.label }}</strong>
                    <span>{{ formatWhen(b.createdAt) }}</span>
                  </div>
                  <button type="button" class="cfg-btn cfg-btn--sm" @click="restoreBackup(b.id, b.label)">Restore</button>
                </li>
              </ul>
              <p v-else class="shield-hint">None yet — create one before large edits.</p>
            </section>
          </div>
        </template>

        <div v-else class="shield-placeholder">
          <h4>{{ activeLabel }}</h4>
        </div>
      </div>
    </div>

    <ConfirmDialog
      v-model="restoreConfirmOpen"
      title="Restore Shield backup"
      :message="restoreConfirmMessage"
      confirm-text="Restore"
      cancel-text="Cancel"
      danger
      @confirm="confirmRestoreBackup"
      @cancel="clearRestoreConfirm"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import ConfirmDialog from '../ConfirmDialog.vue'
import InfoHint from '../InfoHint.vue'
import {
  askShieldAssistant,
  createShieldBackup,
  createShieldFilter,
  createShieldUserBlock,
  deleteShieldFilter,
  deleteShieldUserBlock,
  fetchShieldBackups,
  fetchShieldClosedUsers,
  fetchShieldFilters,
  fetchShieldSettings,
  fetchShieldUserBlocks,
  reopenShieldClosedUser,
  restoreShieldBackup,
  runShieldCLI,
  updateShieldFilter,
  updateShieldSettings,
} from '@/api/shield'
import { notifyError, notifySuccess } from '@/utils/notify'

const props = defineProps({
  siteId: {
    type: [Number, String],
    default: null,
  },
  section: {
    type: String,
    default: '',
  },
  // The parent (Protect tab) owns the navigation; render the section only.
  hideNav: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['saved', 'navigate'])

/** Jump to a Protect tab section (e.g. waf-access) when embedded in SiteProtectPanel. */
const goProtect = (target) => {
  emit('navigate', target)
}

const navItems = [
  { id: 'protection', label: 'Protection', hint: 'Attack, network, filters' },
  { id: 'gate', label: 'Access mode', hint: 'Maintenance, whitelist only' },
  { id: 'access', label: 'Limits & users', hint: 'Xtream limits, user blocks' },
  { id: 'sharing', label: 'Sharing', hint: 'Multi-IP & devices' },
  { id: 'tools', label: 'Tools', hint: 'Ask, CLI, backups' },
]

const readyCommands = [
  { id: 'help', hint: 'List ready commands' },
  { id: 'status', hint: 'Live Attack / gate / service summary' },
  { id: 'user-blocks', hint: 'Manual account blocks' },
  { id: 'closed-users', hint: 'Accounts closed by sharing' },
  { id: 'decisions', hint: 'Recent Shield decisions' },
  { id: 'filters', hint: 'Request filters and dry-run state' },
  { id: 'backups', hint: 'List rule snapshots' },
]

const askExamples = [
  'What is Attack mode?',
  'How does sharing work?',
  'What is dry-run?',
  'What is whitelist-only?',
]

const ATTACK_HELP = [
  'Attack defense',
  'When armed, each edge limits IPs that are new to this site during a flood.',
  '',
  'While armed',
  '• An IP that has not had a successful answer from this site may send 60 requests per 10 s; more are refused.',
  '• An IP that keeps going to 180 per 10 s is banned from this site for 10 minutes.',
  '• Visitors and viewers who already had answers are not limited, so open streams keep playing.',
  '',
  'Important',
  '• Works for every site, with or without the Proxy Shield add-on.',
  '• Start, new peaks and end raise a panel alarm and appear in the decision log.',
  '• Independent of the WAF security level and of L7 Guard; they all run together.',
  '',
  'Use the Mode, Threshold, × baseline, and Smart detection helps below for each control.',
].join('\n')

const ATTACK_MODE_HELP = [
  'Mode — when Attack defense is armed',
  '',
  'Off',
  '• Attack defense stays idle.',
  '• Rate spikes are not handled by this layer (WAF / other Shield rules may still apply).',
  '',
  'Auto (recommended)',
  '• Idle during normal traffic.',
  '• Arms when either Threshold / min or × baseline is crossed.',
  '• The baseline (normal level) is learned per edge over the first 10 minutes of traffic; until then only the threshold applies.',
  '• Disarms after traffic stays under half the arming level for a minute.',
  '',
  'Always',
  '• Stays armed at all times, even when traffic is quiet.',
  '• Use for under-attack sites or when you want maximum edge filtering.',
].join('\n')

const ATTACK_THRESHOLD_HELP = [
  'Threshold / min — absolute rate trigger (Auto mode)',
  '',
  'What it is',
  '• Requests per minute across this site on the edge.',
  '• In Auto mode, Attack arms when live rate reaches this number.',
  '',
  'How to choose',
  '• Set above your normal peak so quiet hours stay unarmed.',
  '• Default 3000 is a starting point — raise for busy sites, lower for small ones.',
  '',
  'With × baseline',
  '• Auto arms if EITHER this threshold OR the baseline multiple is crossed.',
].join('\n')

const ATTACK_BASELINE_HELP = [
  '× baseline — relative rate trigger (Auto mode)',
  '',
  'What it is',
  '• Multiple of this site’s usual (learned) request rate.',
  '• Example: 5× means “five times busier than normal”.',
  '',
  'Why it exists',
  '• Catches sudden spikes even when absolute Threshold / min is not hit yet.',
  '• Useful when traffic volume changes by time of day.',
  '',
  'With Threshold / min',
  '• Auto arms if EITHER × baseline OR the absolute threshold is crossed.',
].join('\n')

const SMART_DETECTION_HELP = [
  'Smart detection — behavior scoring on top of Attack mode',
  '',
  'What it does',
  '• Scores each IP on this site per minute: flood (600 requests, +40), error rate (half of 20+ answers are errors, +25), scanning (30 × 404, +35), failed sign-ins (10 × 401/403, +30), User-Agent switching (+20), device-ID scans (+35).',
  '• Signals in the same minute add up; 50 points trips. One signal alone never trips.',
  '• Works together with Attack mode; it does not replace Mode. Whitelisted IPs are never scored.',
  '',
  'Off',
  '• No smart scoring. Only Attack mode / other Shield rules apply.',
  '',
  'Monitor',
  '• Scores and logs suspicious clients.',
  '• Does not ban from smart scores alone — review in Analytics first.',
  '',
  'On',
  '• Bans an IP from this site when its score trips: 5 min, then 15 min, 1 h, 6 h and 24 h for repeat offenders.',
  '• Prefer Monitor until you trust the signals for this site.',
].join('\n')

const attackModes = [
  { id: 'off', label: 'Off', hint: 'Attack defense idle' },
  { id: 'auto', label: 'Auto', hint: 'Arm when Threshold or × baseline is crossed' },
  { id: 'always', label: 'Always', hint: 'Stay armed at all times' },
]

const smartModes = [
  { id: 'off', label: 'Off', hint: 'No behavior scoring' },
  { id: 'monitor', label: 'Monitor', hint: 'Score and log only — no smart bans' },
  { id: 'on', label: 'On', hint: 'Score and enforce temporary bans' },
]

const NETWORK_HELP = [
  'Network filters',
  'Refuse scanners and unwanted network sources at the edge, before they reach your origin.',
  '',
  'Groups on this card',
  '• Scan traps / Deny direct IP — stop probes and bare-IP Host requests.',
  '• Block net types — VPN, Tor, and hosting / cloud ranges.',
  '• ASN — allow or deny specific network owners by AS number.',
  '',
  'Note',
  '• Country GEO still lives under WAF → Access control.',
  '• Use the (i) next to each control for details.',
].join('\n')

const SCAN_TRAPS_HELP = [
  'Scan traps — ban common scanner probes',
  '',
  'What it does',
  '• Watches for requests to paths scanners love: /.env, admin panels, wordpress probes, etc.',
  '• When a client hits those traps, its IP is temporarily banned.',
  '',
  'When to use',
  '• On for almost every public site — cheap signal, few false positives.',
  '• Leave off only if you intentionally expose those paths for testing.',
  '',
  'Related',
  '• Ban (min) sets how long the temporary ban lasts.',
].join('\n')

const SCAN_TRAP_BAN_HELP = [
  'Ban (min) — how long a scan-trap hit stays blocked',
  '',
  'What it is',
  '• Minutes an IP stays banned after triggering a scan trap.',
  '• Only applies while Scan traps is on.',
  '',
  'How to choose',
  '• Default 120 (2 hours) is a solid starting point.',
  '• Raise for noisy scanners; lower if you worry about shared NATs.',
].join('\n')

const DENY_DIRECT_IP_HELP = [
  'Deny direct IP — refuse bare-IP Host headers',
  '',
  'What it does',
  '• Blocks requests whose Host header is a raw IP (e.g. http://1.2.3.4/) instead of your domain.',
  '• Legitimate browsers and APIs send your hostname; scanners and bots often hit the edge IP directly.',
  '',
  'When to use',
  '• On when DNS is the only intended entry (usual for websites and APIs).',
  '• Off if you must allow clients that connect by IP on purpose.',
].join('\n')

const BLOCK_NET_TYPES_HELP = [
  'Block net types — filter by how the client connects',
  '',
  'What it does',
  '• Refuses traffic from known VPN exits, Tor relays, and/or hosting / cloud ranges.',
  '• Each type is independent — turn on only what you need.',
  '',
  'Trade-offs',
  '• Strong against anonymizers and automated abuse.',
  '• Can block real users on corporate VPNs or cloud offices — use ASN Allow for exceptions.',
  '',
  'Related',
  '• ASN Allow / Deny override or refine these broad buckets.',
].join('\n')

const BLOCK_VPN_HELP = [
  'VPN — block VPN and proxy providers',
  '',
  'What it does',
  '• Refuses clients whose network is a VPN or proxy provider (for example NordVPN): a public list of VPN ASNs, refreshed hourly on each edge, plus the network name in the edge GeoIP data.',
  '• VPNs that rent ordinary hosting look like Datacenter instead; turn that on too to catch them.',
  '',
  'When to use',
  '• On when you want to stop anonymized browsing and credential stuffing from VPNs.',
  '• Off if your customers commonly use VPNs (remote staff, privacy-minded users).',
  '',
  'Tip',
  '• Put trusted VPN ASNs in ASN Allow if you need a few exceptions.',
].join('\n')

const BLOCK_TOR_HELP = [
  'Tor — block Tor exit relays',
  '',
  'What it does',
  '• Refuses clients coming from the Tor Project exit-relay list.',
  '• Each edge refreshes the list hourly; the Bad IP lists chip shows how many exits it holds.',
  '',
  'When to use',
  '• On for most commercial sites — Tor exits are a common abuse source.',
  '• Off only if you intentionally serve Tor users.',
].join('\n')

const BLOCK_DATACENTER_HELP = [
  'Datacenter — block hosting / cloud ranges',
  '',
  'What it does',
  '• Refuses IPs owned by hosting providers and cloud networks (AWS, GCP, Hetzner, etc.): a public list of about 950 hosting ASNs, refreshed hourly on each edge, plus the network name in the edge GeoIP data.',
  '• Home / mobile / business broadband is usually unaffected.',
  '',
  'When to use',
  '• On to cut botnets and scripted abuse that runs from VPS hosts.',
  '• Off (or use ASN Allow) if partners, monitoring, or APIs call you from cloud IPs.',
  '',
  'Caution',
  '• Aggressive — confirm legitimate cloud callers before enabling on API-heavy sites.',
].join('\n')

const ASN_HELP = [
  'ASN — allow or deny by network owner',
  '',
  'What an ASN is',
  '• Autonomous System Number — the ID of an ISP, cloud, or hosting network (e.g. AS13335).',
  '',
  'How lists work',
  '• Allow — always let these ASNs through, even if a net-type block would refuse them.',
  '• Deny — always refuse these ASNs.',
  '• Enter comma- or space-separated values: AS64500 or 64500.',
  '',
  'Typical use',
  '• Allow your office / CDN / monitoring ASN while Datacenter is on.',
  '• Deny a specific abusive hosting ASN without blocking all datacenters.',
].join('\n')

const ASN_ALLOW_HELP = [
  'ASN Allow — exceptions that always pass',
  '',
  'What it does',
  '• Listed ASNs are allowed even when VPN / Tor / Datacenter blocks are on.',
  '',
  'Examples',
  '• Your company VPN ASN.',
  '• A partner API that runs on AWS while Datacenter is blocked.',
  '',
  'Format',
  '• AS64500, AS64501  or  64500 64501',
].join('\n')

const ASN_DENY_HELP = [
  'ASN Deny — networks that are always refused',
  '',
  'What it does',
  '• Listed ASNs are refused regardless of other Network toggles.',
  '',
  'Examples',
  '• A hosting ASN that keeps attacking you.',
  '• A region of cloud space you never want to serve.',
  '',
  'Format',
  '• AS13335  or  13335 — comma- or space-separated for several.',
].join('\n')

const FILTERS_HELP = [
  'Filters — match request fields and optionally block',
  '',
  'What they do',
  '• Match User-Agent, Referrer, Path, Query, Method, or empty UA.',
  '• Ops: Regex, Equals, Contains, or Empty.',
  '',
  'Safe workflow',
  '1. Add the filter with Dry-run on.',
  '2. Watch Analytics → Proxy Shield for dry-run matches.',
  '3. Flip the row to Enforce when the pattern looks right.',
  '',
  'When enforced',
  '• Matching requests are refused on the edge (HTTP 444 — connection closed, no body).',
].join('\n')

const DRY_RUN_HELP = [
  'Dry-run — log matches without blocking',
  '',
  'On (dry-run)',
  '• The edge still evaluates the filter.',
  '• Matches are logged only — the visitor is not blocked.',
  '• Review hits in Analytics → Proxy Shield (dry-run matches).',
  '',
  'Off (enforce)',
  '• Matching requests are refused on the edge (HTTP 444).',
  '• Use after dry-run shows the pattern hits abuse, not real users.',
  '',
  'On existing rows',
  '• Use Enforce / Dry-run on each filter to switch modes without recreating it.',
].join('\n')

const FILTER_FIELD_HINT = 'Which request field to match'
const FILTER_OP_HINT = 'How to compare the field to the pattern'

const GATE_HELP = [
  'Gate — who is allowed through the edge',
  '',
  'Controls on this card',
  '• Whitelist only — lock the site to listed IPs.',
  '• Maintenance — show a 503 page to normal visitors.',
  '• Message — text returned while Maintenance is on.',
  '',
  'Related to WAF',
  '• The IP list is NOT edited here — it lives under WAF → Access control → Whitelist.',
  '• This card only turns the gate lock / maintenance page on or off.',
  '',
  'Caution',
  '• Either switch can lock out real users. Add your own IP to the WAF whitelist first.',
].join('\n')

const WHITELIST_ONLY_HELP = [
  'Whitelist only — refuse everyone not on the WAF whitelist',
  '',
  'What it does',
  '• When on, only IPs on the WAF whitelist get through Proxy Shield.',
  '• Everyone else is refused — useful for staging, private portals, or lockdown.',
  '',
  'Where the list lives (important)',
  '• Edit IPs under WAF → Access control → Whitelist (use “Open WAF whitelist”).',
  '• This switch does not contain the list — it only locks the gate to that list.',
  '',
  'Caution',
  '• Add your own IP in WAF first, or you can lock yourself out.',
].join('\n')

const MAINTENANCE_HELP = [
  'Maintenance — temporary 503 for normal visitors',
  '',
  'What it does',
  '• When on, visitors see the maintenance Message (HTTP 503).',
  '• Use while you upgrade origin, migrate DNS, or pause a site briefly.',
  '',
  'With Whitelist only',
  '• If both are on, listed IPs can still get in; everyone else gets 503.',
  '• If only Maintenance is on, almost all visitors get 503.',
  '',
  'Tip',
  '• Leave this off in normal production.',
].join('\n')

const MAINTENANCE_MESSAGE_HELP = [
  'Message — text shown during Maintenance',
  '',
  'What it is',
  '• Body returned with the 503 while Maintenance is on.',
  '• Ignored while Maintenance is off (field is dimmed).',
  '',
  'Tips',
  '• Keep it short and clear: “We’ll be back shortly.”',
  '• Avoid putting secrets or internal URLs in this text.',
].join('\n')

const LIMITS_AUTO_BAN_HELP = [
  'Limits & auto-ban — rate, concurrency, and noisy IPs',
  '',
  'Limits',
  '• Cap how fast one IP can request, and how many open connections an IP or account may hold.',
  '',
  'Auto-ban',
  '• After too many refused hits in a short window, temporarily ban that IP.',
  '',
  'Not the same as WAF rate limits',
  '• WAF → Rate limits (Anti-CC, interval / per-second / response freq) is a separate layer.',
  '• Proxy Shield limits run at the edge gate; both can apply to the same request.',
  '• Use “Open WAF rate limits” if you meant those rules instead.',
  '',
  'Note',
  '• 0 on Concurrent fields means unlimited.',
  '• Account concurrency needs a login the edge can read (Basic auth, username query, or portal token).',
].join('\n')

const LIMITS_HELP = [
  'Limits — Proxy Shield per-IP and per-account caps',
  '',
  'Requests / IP / min',
  '• Hard ceiling on requests from one client IP each minute (Shield gate).',
  '',
  'Concurrent / IP',
  '• Max different streams (channels, movies) one IP may watch at once. 0 = unlimited.',
  '',
  'Concurrent / account',
  '• Max different streams one login may watch at once. 0 = unlimited.',
  '• Needs a readable account on the request (see User blocks help).',
  '',
  'vs WAF',
  '• Different from WAF Anti-CC / frequency rules — see the note on this card.',
].join('\n')

const REQ_PER_IP_HELP = [
  'Requests / IP / min — request-rate ceiling',
  '',
  'What it does',
  '• Caps how many requests one client IP may send per minute through this site.',
  '• Extra requests above the cap are refused at the edge.',
  '',
  'How to choose',
  '• Set above normal peak browsing / API use for one user.',
  '• Lower for public APIs that attract scrapers; higher for streaming heavy sites.',
].join('\n')

const CONCURRENT_IP_HELP = [
  'Concurrent / IP — streams watched from one IP',
  '',
  'What it does',
  '• Counts different stream ids (/live, /movie, /series, /timeshift), not connections: reconnects, seeking and HLS playlist refreshes of the same stream do not use another slot.',
  '• A stream counts while it is playing, or for 15 s after its last HLS playlist request; a finished stream frees its slot at once, so switching channels works.',
  '• A new stream over the limit is refused. 0 means unlimited.',
  '',
  'Typical use',
  '• Streaming / IPTV: keep a small number (e.g. 2–4) so one IP cannot fan out dozens of plays.',
  '• Websites / APIs: often leave higher or 0 unless abuse is common.',
].join('\n')

const CONCURRENT_ACCOUNT_HELP = [
  'Concurrent / account — open connections per login',
  '',
  'What it does',
  '• Limits simultaneous connections for one account (username).',
  '• 0 means unlimited.',
  '',
  'Account identity',
  '• Edge reads the login from HTTP Basic auth, a username query parameter, or a portal token.',
  '• Without a login on the request, this limit cannot apply.',
  '',
  'Typical use',
  '• Stop one shared password from feeding many players at once (pairs with Sharing).',
].join('\n')

const AUTO_BAN_HELP = [
  'Auto-ban — temporary ban after repeated Shield refusals',
  '',
  'What it does',
  '• Counts refused / blocked hits from an IP inside a time window (Proxy Shield decisions).',
  '• When Hits is reached inside Window (min), that IP is banned for Ban (min).',
  '',
  'Example',
  '• Hits 30 · Window 5 · Ban 60 → 30 refusals in 5 minutes → banned for 1 hour.',
  '',
  'vs WAF',
  '• This is not WAF blacklist / Anti-CC. It reacts to Shield refusals (filters, net types, gates, limit hits).',
  '• WAF has its own block and challenge actions under Rate limits / Access control.',
  '',
  'Tip',
  '• Complements Attack mode; it does not replace it.',
].join('\n')

const AUTO_BAN_HITS_HELP = [
  'Hits — how many refusals trip auto-ban',
  '',
  'What it is',
  '• Number of refused / blocked responses from one IP inside the Window that trigger a ban.',
  '',
  'How to choose',
  '• Default 30 is a starting point.',
  '• Lower for aggressive lockdown; higher if shared NATs cause false bans.',
].join('\n')

const AUTO_BAN_WINDOW_HELP = [
  'Window (min) — how long Hits are counted',
  '',
  'What it is',
  '• Rolling minutes in which refused hits from an IP are tallied toward Auto-ban.',
  '',
  'Example',
  '• Window 5 with Hits 30 means “30 refusals within any 5-minute span”.',
].join('\n')

const AUTO_BAN_DURATION_HELP = [
  'Ban (min) — how long an auto-banned IP stays blocked',
  '',
  'What it is',
  '• Minutes the IP remains banned after Auto-ban trips.',
  '',
  'How to choose',
  '• Default 60 (1 hour) is typical.',
  '• Raise for repeat abusers; lower if you worry about shared office / mobile NATs.',
].join('\n')

const USER_BLOCKS_HELP = [
  'User blocks — manually refuse an account at the edge',
  '',
  'What it does',
  '• Blocks a login username so that account cannot use the site through this edge.',
  '• Applies as soon as you click Block — no Save needed for this list.',
  '',
  'How the edge knows the account',
  '• HTTP Basic auth',
  '• username query parameter (Xtream-style APIs)',
  '• portal token on set-top-box / streaming portals',
  '',
  'Not the IP whitelist',
  '• IP allow/deny lists stay under WAF → Access control.',
  '• This list is account (username) based.',
].join('\n')

const USER_BLOCK_PERMANENT_HELP = [
  'Permanent — keep the account blocked until removed',
  '',
  'On',
  '• Block stays until you click Remove.',
  '',
  'Off',
  '• Temporary block (edge policy may expire it; prefer Permanent for intentional bans).',
].join('\n')

const SHARING_HELP = [
  'Account sharing — one login used from too many places',
  '',
  'What it does',
  '• Watches how many distinct IPs and network providers use the same username inside the Window.',
  '• First Alert thresholds warn; higher Close thresholds temporarily close the account.',
  '',
  'Requirement',
  '• Each request must carry a login the edge can read (Basic auth, username=…, or portal token).',
  '• Sites without logins should leave this off — IP-based Shield rules still work.',
  '',
  'Related',
  '• Closed users list below shows accounts this rule closed.',
  '• Access → Concurrent / account is a different cap (open connections), not sharing detection.',
].join('\n')

const SHARING_ENABLED_HELP = [
  'Enabled — turn account-sharing detection on or off',
  '',
  'On',
  '• Edge counts IPs / providers per username inside the Window.',
  '• Alert and Close thresholds below apply.',
  '',
  'Off',
  '• No sharing alerts or automatic closes from this feature.',
  '• Existing closed users stay closed until you Open them.',
].join('\n')

const SHARING_WINDOW_HELP = [
  'Window — how long IPs / providers are counted',
  '',
  'What it is',
  '• Rolling minutes for “how many places used this login recently”.',
  '• Default 60 = one hour.',
  '',
  'Tip',
  '• Shorter windows catch bursts; longer windows catch slow sharing.',
].join('\n')

const SHARING_ALERT_HELP = [
  'Alert — warn before closing',
  '',
  'What it does',
  '• When Alert at IPs or Alert at providers is crossed inside the Window, Shield logs / reports an alert.',
  '• The account is not closed yet — Close thresholds handle that.',
  '',
  'Tip',
  '• Set Alert lower than Close so you see soft signals first in Analytics.',
].join('\n')

const SHARING_ALERT_IPS_HELP = [
  'Alert at IPs — distinct client IPs that trigger an alert',
  '',
  'Example',
  '• Alert at IPs = 3 → the 3rd different IP using this login inside the Window raises an alert.',
].join('\n')

const SHARING_ALERT_PROVIDERS_HELP = [
  'Alert at providers — distinct networks (ISPs / ASNs) that trigger an alert',
  '',
  'What a provider is',
  '• Roughly “different network owners” — e.g. home ISP vs mobile vs another country.',
  '',
  'Example',
  '• Alert at providers = 2 → login seen from 2 different providers inside the Window → alert.',
].join('\n')

const SHARING_CLOSE_HELP = [
  'Close — temporarily shut the shared account',
  '',
  'What it does',
  '• When Close at IPs or Close at providers is crossed, the account is closed for Close for (hours).',
  '• Closed accounts appear in Closed users; you can Open them (until Max reopens is exceeded).',
  '',
  'Tip',
  '• Keep Close thresholds above Alert so warnings come first.',
].join('\n')

const SHARING_CLOSE_IPS_HELP = [
  'Close at IPs — distinct IPs that close the account',
  '',
  'Example',
  '• Close at IPs = 5 → the 5th different IP using this login inside the Window closes it.',
].join('\n')

const SHARING_CLOSE_PROVIDERS_HELP = [
  'Close at providers — distinct networks that close the account',
  '',
  'Example',
  '• Close at providers = 3 → login seen from 3 providers inside the Window → account closed.',
].join('\n')

const SHARING_CLOSE_HOURS_HELP = [
  'Close for (hours) — how long a closed account stays shut',
  '',
  'What it is',
  '• Hours the account remains closed after a sharing Close.',
  '• Default 24 = one day.',
  '',
  'After that',
  '• The account can be used again unless it hit Max reopens and became permanent.',
].join('\n')

const SHARING_MAX_REOPEN_HELP = [
  'Max reopens — how many times you may Open a closed account',
  '',
  'What it does',
  '• Each Open on Closed users counts as a reopen.',
  '• After Max reopens, further abuse can make the close permanent (new username required).',
  '',
  'Example',
  '• Max reopens = 2 → you can Open twice; a third close cycle may lock permanently.',
].join('\n')

const MAC_SCAN_HELP = [
  'Device-ID scan — stop MAC / device brute force',
  '',
  'What it does',
  '• Watches one IP trying many device IDs (MAC addresses) in a short Window.',
  '• Typical attack against MAG / Stalker / set-top-box portals.',
  '',
  'When it applies',
  '• Part of the Xtream / IPTV profile of the Proxy Shield add-on.',
  '',
  'vs Account sharing',
  '• Sharing watches one username across many IPs.',
  '• Device-ID scan watches one IP across many device IDs.',
].join('\n')

const MAC_SCAN_ENABLED_HELP = [
  'Enabled — turn device-ID scan protection on or off',
  '',
  'On',
  '• IPs that exceed Device IDs / window inside Window (s) are banned for Ban (min).',
  '',
  'Off',
  '• No bans from device-ID cycling.',
].join('\n')

const MAC_SCAN_LIMIT_HELP = [
  'Device IDs / window — how many IDs trip a ban',
  '',
  'What it is',
  '• Distinct device IDs (MACs) from one IP inside Window (s) before a ban.',
  '• Default 10 is a starting point for portal brute-force.',
].join('\n')

const MAC_SCAN_WINDOW_HELP = [
  'Window (s) — seconds in which device IDs are counted',
  '',
  'What it is',
  '• Short rolling window (seconds, not minutes) for device-ID floods.',
  '• Default 60 = one minute.',
].join('\n')

const MAC_SCAN_BAN_HELP = [
  'Ban (min) — how long the scanning IP stays blocked',
  '',
  'What it is',
  '• Minutes the abusive IP is banned after hitting the device-ID limit.',
  '• Default 120 = two hours.',
].join('\n')

const CLOSED_USERS_HELP = [
  'Closed users — accounts closed by sharing rules',
  '',
  'What you see',
  '• Username, status, how many times closed / reopened.',
  '',
  'Open',
  '• Reopens a closed account immediately (no Save).',
  '• Counts toward Max reopens on Account sharing.',
  '',
  'Permanent',
  '• After too many reopen cycles, the account may stay permanently closed — create a new username.',
  '',
  'Analytics',
  '• Use All activity / Analytics for the full sharing history.',
].join('\n')

const ASK_HELP = [
  'Ask — explain Shield settings for this site',
  '',
  'What it does',
  '• Answers in plain language using the live Proxy Shield config.',
  '• Read-only — it never changes a setting.',
  '',
  'Good questions',
  '• Attack mode, sharing, whitelist-only, maintenance',
  '• Filters / dry-run, device-ID scans, ASN / VPN, CLI',
  '',
  'Tip',
  '• Use the example chips, or type your own question and press Ask.',
].join('\n')

const CLI_HELP = [
  'CLI — typed Shield commands for this site',
  '',
  'What it does',
  '• Runs short commands against this site’s Shield data (status, lists, some writes).',
  '• Output appears in the transcript below the chips.',
  '',
  'Safety',
  '• Commands are audited.',
  '• Read chips (help, status, lists) are safe to explore.',
  '• Write commands (e.g. attack-mode auto) change live settings — prefer the UI tabs when unsure.',
  '',
  'Tips',
  '• Start with help.',
  '• ↑ / ↓ cycles recent commands.',
].join('\n')

const CLI_COMMANDS_HELP = [
  'Ready commands — one-click CLI starters',
  '',
  'help — list commands',
  'status — Attack / gate / limits summary',
  'user-blocks — manual account blocks',
  'closed-users — sharing closures',
  'decisions — recent allow / refuse log',
  'filters — request filters',
  'backups — list snapshots',
  '',
  'More',
  '• Type help in the prompt for the full set (settings, attack-mode, whitelist-only, …).',
].join('\n')

const BACKUPS_HELP = [
  'Backups — snapshots of Shield rules',
  '',
  'What is saved',
  '• A point-in-time copy of Proxy Shield settings (and related rule payload) for this site.',
  '• The panel keeps the last 30 backups.',
  '',
  'Backup now',
  '• Create a snapshot before large edits or experiments.',
  '',
  'Restore',
  '• Overwrites the current live Shield config with that snapshot.',
  '• Asks for confirmation first — take a fresh Backup if you might need to undo.',
  '',
  'Tip',
  '• Restore does not replace WAF rules — only Proxy Shield.',
].join('\n')

const defaultSection = () => props.section || 'protection'

const activeSection = ref(defaultSection())
const form = ref(null)
const saving = ref(false)
const userBlocks = ref([])
const blockingUser = ref(false)
const newBlock = ref({ username: '', reason: '', permanent: true })
const closedUsers = ref([])
const closedUsersPreview = computed(() => closedUsers.value.slice(0, 8))
const filters = ref([])
const addingFilter = ref(false)
const newFilter = ref({
  matchField: 'user_agent',
  matchOp: 'regex',
  matchValue: '',
  dryRun: true,
})
const asnAllowText = ref('')
const asnDenyText = ref('')
const askQuestion = ref('')
const askAnswer = ref('')
const asking = ref(false)
const backups = ref([])
const backingUp = ref(false)
const cliInput = ref('')
const cliTranscript = ref('shield▸ help\n')
const cliBusy = ref(false)
const cliHistory = ref([])
const cliHistoryIdx = ref(-1)


const activeLabel = computed(() => navItems.find((n) => n.id === activeSection.value)?.label || '')

const formatWhen = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return String(value)
  return d.toLocaleString()
}

const parseAsnList = (text) =>
  String(text || '')
    .split(/[,\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)

const syncAsnText = () => {
  asnAllowText.value = (form.value?.asnAllow || []).join(', ')
  asnDenyText.value = (form.value?.asnDeny || []).join(', ')
}

const loadSettings = async () => {
  if (!props.siteId) return
  try {
    form.value = await fetchShieldSettings(props.siteId)
    syncAsnText()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Settings could not be loaded.')
  }
}

const loadUserBlocks = async () => {
  if (!props.siteId) return
  try {
    const rows = await fetchShieldUserBlocks(props.siteId)
    userBlocks.value = Array.isArray(rows) ? rows : []
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'User blocks could not be loaded.')
  }
}

const addUserBlock = async () => {
  if (!props.siteId || !newBlock.value.username.trim()) return
  blockingUser.value = true
  try {
    await createShieldUserBlock(props.siteId, {
      username: newBlock.value.username.trim(),
      reason: newBlock.value.reason.trim(),
      permanent: Boolean(newBlock.value.permanent),
    })
    newBlock.value = { username: '', reason: '', permanent: true }
    notifySuccess('Proxy Shield', 'User blocked.')
    await loadUserBlocks()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'User could not be blocked.')
  } finally {
    blockingUser.value = false
  }
}

const removeUserBlock = async (blockId) => {
  if (!props.siteId || !blockId) return
  try {
    await deleteShieldUserBlock(props.siteId, blockId)
    notifySuccess('Proxy Shield', 'Block removed.')
    await loadUserBlocks()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Block could not be removed.')
  }
}

const loadSharingData = async () => {
  if (!props.siteId) return
  try {
    const closed = await fetchShieldClosedUsers(props.siteId)
    closedUsers.value = Array.isArray(closed) ? closed : []
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Sharing data could not be loaded.')
  }
}

const reopenClosed = async (closedId) => {
  if (!props.siteId || !closedId) return
  try {
    await reopenShieldClosedUser(props.siteId, closedId)
    notifySuccess('Proxy Shield', 'Account reopened. Ask the owner to change the password.')
    await loadSharingData()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'User could not be reopened.')
  }
}

const loadFilters = async () => {
  if (!props.siteId) return
  try {
    const rows = await fetchShieldFilters(props.siteId)
    filters.value = Array.isArray(rows) ? rows : []
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Filters could not be loaded.')
  }
}

const addFilter = async () => {
  if (!props.siteId) return
  addingFilter.value = true
  try {
    await createShieldFilter(props.siteId, {
      matchField: newFilter.value.matchField,
      matchOp: newFilter.value.matchOp,
      matchValue: newFilter.value.matchValue,
      dryRun: Boolean(newFilter.value.dryRun),
    })
    newFilter.value = { matchField: 'user_agent', matchOp: 'regex', matchValue: '', dryRun: true }
    notifySuccess('Proxy Shield', 'Filter added.')
    await loadFilters()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Filter could not be added.')
  } finally {
    addingFilter.value = false
  }
}

const toggleFilterDryRun = async (rule) => {
  if (!props.siteId || !rule?.id) return
  try {
    await updateShieldFilter(props.siteId, rule.id, { dryRun: !rule.dryRun })
    await loadFilters()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Filter could not be updated.')
  }
}

const removeFilter = async (filterId) => {
  if (!props.siteId || !filterId) return
  try {
    await deleteShieldFilter(props.siteId, filterId)
    notifySuccess('Proxy Shield', 'Filter deleted.')
    await loadFilters()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Filter could not be deleted.')
  }
}

const saveSettings = async () => {
  if (!props.siteId || !form.value) return
  const siteId = props.siteId
  saving.value = true
  try {
    const payload = {
      // The plan (tier) is set by an admin; the API keeps it on a customer save.
      ...form.value,
      asnAllow: parseAsnList(asnAllowText.value),
      asnDeny: parseAsnList(asnDenyText.value),
    }
    const saved = await updateShieldSettings(siteId, payload)
    // The user may have switched sites while the save was in flight; don't show
    // this site's response under the newly selected one.
    if (props.siteId !== siteId) {
      notifySuccess('Proxy Shield', 'Saved.')
      return
    }
    form.value = saved
    syncAsnText()
    notifySuccess('Proxy Shield', 'Saved.')
    emit('saved', form.value)
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Could not save.')
  } finally {
    saving.value = false
  }
}

const loadBackups = async () => {
  if (!props.siteId) return
  try {
    const rows = await fetchShieldBackups(props.siteId)
    backups.value = Array.isArray(rows) ? rows : []
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Backups could not be loaded.')
  }
}

const makeBackup = async () => {
  if (!props.siteId) return
  backingUp.value = true
  try {
    await createShieldBackup(props.siteId)
    notifySuccess('Proxy Shield', 'Backup saved.')
    await loadBackups()
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Backup failed.')
  } finally {
    backingUp.value = false
  }
}

const restoreConfirmOpen = ref(false)
const restoreTargetId = ref(null)
const restoreTargetLabel = ref('')

const restoreConfirmMessage = computed(() => {
  const name = restoreTargetLabel.value || 'this backup'
  return `Restore “${name}”? This replaces the live Proxy Shield settings for this site.`
})

const restoreBackup = (backupId, label = '') => {
  if (!props.siteId || !backupId) return
  restoreTargetId.value = backupId
  restoreTargetLabel.value = label || `backup #${backupId}`
  restoreConfirmOpen.value = true
}

const clearRestoreConfirm = () => {
  restoreConfirmOpen.value = false
  restoreTargetId.value = null
  restoreTargetLabel.value = ''
}

const confirmRestoreBackup = async () => {
  const backupId = restoreTargetId.value
  clearRestoreConfirm()
  if (!props.siteId || !backupId) return
  try {
    await restoreShieldBackup(props.siteId, backupId)
    notifySuccess('Proxy Shield', 'Restored.')
    await Promise.all([loadSettings(), loadFilters(), loadUserBlocks()])
    emit('saved', form.value)
  } catch (error) {
    notifyError('Proxy Shield', error?.message || 'Restore failed.')
  }
}

const askExample = (question) => {
  askQuestion.value = question
  void askAssistant()
}

const askAssistant = async () => {
  if (!props.siteId || !askQuestion.value.trim()) return
  asking.value = true
  askAnswer.value = ''
  try {
    const res = await askShieldAssistant(props.siteId, askQuestion.value.trim())
    askAnswer.value = res?.answer || res?.message || String(res || '')
  } catch (error) {
    askAnswer.value = error?.message || 'Ask failed.'
  } finally {
    asking.value = false
  }
}

const appendCLI = (line) => {
  cliTranscript.value = `${cliTranscript.value}${line}\n`
}

const runCLI = async () => {
  const command = cliInput.value.trim()
  if (!props.siteId || !command || cliBusy.value) return
  cliBusy.value = true
  appendCLI(`shield▸ ${command}`)
  cliHistory.value = [command, ...cliHistory.value.filter((c) => c !== command)].slice(0, 50)
  cliHistoryIdx.value = -1
  cliInput.value = ''
  try {
    const res = await runShieldCLI(props.siteId, command)
    appendCLI(res?.output || '(no output)')
  } catch (error) {
    appendCLI(error?.message || 'command failed')
  } finally {
    cliBusy.value = false
  }
}

const cliHistoryUp = () => {
  if (!cliHistory.value.length) return
  cliHistoryIdx.value = Math.min(cliHistoryIdx.value + 1, cliHistory.value.length - 1)
  cliInput.value = cliHistory.value[cliHistoryIdx.value] || ''
}

const cliHistoryDown = () => {
  if (cliHistoryIdx.value <= 0) {
    cliHistoryIdx.value = -1
    cliInput.value = ''
    return
  }
  cliHistoryIdx.value -= 1
  cliInput.value = cliHistory.value[cliHistoryIdx.value] || ''
}

const loadSection = async (section) => {
  if (!props.siteId) return
  if (['protection', 'access', 'sharing'].includes(section) && !form.value) await loadSettings()
  if (section === 'protection') await loadFilters()
  if (section === 'access') await loadUserBlocks()
  if (section === 'sharing') await loadSharingData()
  if (section === 'tools') await loadBackups()
}

watch(
  () => props.siteId,
  async (id) => {
    if (!id) return
    form.value = null
    userBlocks.value = []
    activeSection.value = defaultSection()
    await loadSettings()
    await loadSection(activeSection.value)
  },
  { immediate: true },
)

watch(
  () => props.section,
  (section) => {
    if (section) activeSection.value = section
  },
)

watch(activeSection, loadSection)

</script>

<style scoped>
.shield-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  min-height: 0;
}

.shield-body {
  min-width: 0;
}

.shield-stack {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.shield-banner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 12px;
  margin: 0;
  padding: 11px 14px;
  border-radius: var(--radius-lg);
  font-size: 12.5px;
  line-height: 1.4;
}

.shield-banner--warn {
  border: 0.5px solid color-mix(in srgb, var(--dorian-warn, #c9a24a) 45%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-warn, #c9a24a) 10%, transparent);
  color: var(--app-heading);
}

.shield-banner__action {
  margin-left: auto;
  border: 0;
  background: transparent;
  color: var(--dorian-viper-400, var(--app-accent));
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
}

.shield-banner__action:hover,
.shield-banner__action:focus-visible {
  text-decoration: underline;
}

/* Cross-links when a Shield control depends on or overlaps WAF. */
.shield-related {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 8px 14px;
  margin: 0;
  padding: 10px 12px;
  border: 0.5px solid color-mix(in srgb, var(--dorian-l4, #6b9fd4) 35%, var(--app-border));
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--dorian-l4, #6b9fd4) 8%, transparent);
  color: var(--app-text);
  font-size: 12.5px;
  line-height: 1.45;
}

.shield-related p {
  margin: 0;
  flex: 1 1 220px;
  min-width: 0;
}

.shield-related strong {
  color: var(--app-heading);
  font-weight: 650;
}

.shield-related code {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
}

.shield-related__action {
  flex: none;
  margin-left: auto;
  border: 0;
  padding: 0;
  background: transparent;
  color: var(--dorian-viper-400, var(--app-accent));
  font: inherit;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
}

.shield-related__action:hover,
.shield-related__action:focus-visible {
  text-decoration: underline;
}

.shield-card,
.shield-section {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  min-width: 0;
  padding: 14px 16px 16px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted, color-mix(in srgb, var(--app-surface, #111) 88%, transparent));
}

.shield-card__head,
.shield-section__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 2px;
}

.shield-card__head h5,
.shield-section__title {
  margin: 0 0 4px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
  text-transform: none;
  color: var(--app-heading);
}

.shield-card__head p,
.shield-section__blurb {
  margin: 0;
  max-width: 46rem;
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--app-text-muted);
}

.shield-card__head p.shield-note {
  margin-top: 6px;
  font-style: italic;
}

.shield-toggle-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shield-toggle {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 10px 12px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface, color-mix(in srgb, var(--app-surface, #111) 70%, transparent));
  transition: border-color 0.15s ease, background 0.15s ease;
}

.shield-toggle__side {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.shield-toggle.is-on {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 35%, var(--app-border));
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 6%, var(--app-surface, transparent));
}

.shield-toggle__copy {
  min-width: 0;
}

.shield-toggle__copy strong {
  display: block;
  font-size: 13.5px;
  font-weight: 650;
  color: var(--app-heading);
}

.shield-toggle__copy small {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  line-height: 1.4;
  color: var(--app-text-muted);
}

.shield-switch {
  position: relative;
  width: 42px;
  height: 24px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--app-text-muted) 28%, transparent);
  cursor: pointer;
  transition: background 0.15s ease;
  flex: none;
}

.shield-switch[aria-checked='true'] {
  background: var(--dorian-viper-400, var(--app-accent));
}

.shield-switch:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.shield-switch__thumb {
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

.shield-switch[aria-checked='true'] .shield-switch__thumb {
  transform: translateX(18px);
}

.shield-switch-inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 32px;
  padding: 0 4px 0 10px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface, transparent);
  color: var(--app-text-muted);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.shield-switch-inline.is-on {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 35%, var(--app-border));
  color: var(--app-heading);
  background: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 8%, var(--app-surface, transparent));
}

.shield-grid.is-dimmed {
  opacity: 0.55;
  pointer-events: none;
}

.shield-section__label {
  margin: 2px 0 0;
  font-family: var(--font-label);
  font-size: var(--type-label);
  font-weight: 650;
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--app-text-muted);
}

.shield-section__link {
  font-size: 12px;
  font-weight: 600;
  color: var(--dorian-viper-400, var(--app-accent));
  text-decoration: none;
  white-space: nowrap;
}

.shield-section__link:hover {
  text-decoration: underline;
}

.shield-section code {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
}

.shield-hint,
.shield-empty,
.shield-placeholder p {
  margin: 0;
  font-size: 12.5px;
  color: var(--app-text-muted);
  line-height: 1.4;
}

.shield-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  width: 100%;
  max-width: none;
  align-content: start;
  align-items: start;
}

.shield-form > .shield-banner,
.shield-form > .shield-actions,
.shield-form > .shield-fieldset,
.shield-form > .shield-section--full,
.shield-form > .shield-card--full {
  grid-column: 1 / -1;
}

.shield-fieldset {
  border: 0;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
  min-inline-size: 0;
  align-content: start;
}

.shield-fieldset > .shield-section--full,
.shield-fieldset > .shield-card--full {
  grid-column: 1 / -1;
}

.shield-fieldset:disabled {
  opacity: 0.72;
}

.shield-seg {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 3px;
  padding: 3px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface-muted, var(--app-surface, transparent));
  width: fit-content;
}

.shield-seg--wrap {
  width: 100%;
  gap: 4px;
  padding: 4px;
}

.shield-seg__opt {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--btn-height-sm, 28px);
  padding: 6px 12px;
  border: 0 !important;
  border-radius: var(--radius-md);
  background: transparent !important;
  color: var(--app-text-muted) !important;
  font-size: var(--btn-font-size-sm, 12px);
  font-weight: 600;
  box-shadow: none !important;
  cursor: pointer;
  transition: background 0.12s ease, color 0.12s ease;
}

.shield-seg__opt:hover:not(.active):not(:disabled) {
  color: var(--app-heading) !important;
}

.shield-seg__opt.active {
  background: color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 14%, var(--app-surface)) !important;
  color: var(--dorian-viper-400, #3fbd85) !important;
  box-shadow: inset 0 0 0 0.5px color-mix(in srgb, var(--dorian-viper-400, #3fbd85) 40%, transparent) !important;
}

.shield-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 8px 12px;
  width: 100%;
}

.shield-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--app-text-muted);
}

.shield-field--narrow {
  max-width: 180px;
}

.shield-field--inline {
  flex-direction: row;
  align-items: center;
  gap: 8px;
  margin: 0;
  white-space: nowrap;
}

.shield-field--inline input {
  width: 72px;
  padding: 5px 8px;
}

.shield-field--inline.is-dimmed,
.shield-field.is-dimmed {
  opacity: 0.45;
}

.shield-field input,
.shield-field textarea,
.shield-toolbar input,
.shield-toolbar select,
.shield-cli__in input {
  padding: 8px 10px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-md);
  background: var(--app-surface, color-mix(in srgb, var(--app-surface, #111) 70%, transparent));
  color: var(--app-heading);
  font: inherit;
}

.shield-toolbar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.shield-toolbar > select,
.shield-toolbar > input[type='text'],
.shield-toolbar > input:not([type]) {
  flex: 1 1 140px;
  min-width: 120px;
}

.shield-toolbar--ask {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
}

.shield-toolbar--ask > input {
  min-width: 0;
  width: 100%;
}

.shield-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 2px 0 0;
}

.shield-actions :deep(a.cfg-btn) {
  text-decoration: none;
}

.shield-row-list {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.shield-row-list li {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg);
  background: var(--app-surface, color-mix(in srgb, var(--app-surface, #111) 88%, transparent));
}

.shield-row-list li > div {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.shield-row-list span {
  font-size: 12px;
  color: var(--app-text-muted);
}

.shield-row-actions {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.shield-tag {
  font-size: 11.5px;
  color: var(--app-text-muted);
  text-transform: capitalize;
}

.shield-answer {
  margin: 0;
  padding: 12px 14px;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: var(--app-surface, color-mix(in srgb, var(--app-surface, #111) 88%, transparent));
  font-size: 13px;
  line-height: 1.45;
  color: var(--app-heading);
  white-space: pre-wrap;
}

.shield-cli__out {
  margin: 0;
  padding: 12px 14px;
  min-height: 120px;
  max-height: 240px;
  overflow: auto;
  border-radius: var(--radius-lg);
  border: 0.5px solid var(--app-border);
  background: color-mix(in srgb, var(--app-surface, #111) 70%, #000 30%);
  color: var(--app-heading);
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  line-height: 1.45;
  white-space: pre-wrap;
}

.shield-cli__in {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 8px;
  align-items: center;
}

.shield-cli__prompt {
  font-family: var(--font-mono, ui-monospace, monospace);
  font-size: 12px;
  color: var(--dorian-viper-400, var(--app-accent));
}

.shield-placeholder h4 {
  margin: 0;
  color: var(--app-heading);
}

@media (max-width: 980px) {
  .shield-form,
  .shield-fieldset {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .shield-row-list li {
    flex-wrap: wrap;
  }

  .shield-toolbar {
    grid-template-columns: 1fr;
  }

  .shield-cli__in {
    grid-template-columns: 1fr;
  }
}
</style>
