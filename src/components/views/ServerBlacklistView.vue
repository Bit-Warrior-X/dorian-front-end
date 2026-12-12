<template>
  <div class="servers-view">
    <header class="dash-topbar">
      <div class="dash-topbar__left">
        <h1>Temporary blocks</h1>
        <p>Client IPs banned for a while by Drop+Block rules and L7 Guard. Permanent lists live in WAF rules and on each edge.</p>
      </div>
      <div class="dash-topbar__right dash-topbar__links">
        <RouterLink class="dash-panel-link" :to="{ name: 'l7-guard' }">L7 Guard</RouterLink>
        <AppTopbarActions />
      </div>
    </header>
    <AnalyticsGroupNav />
    <div class="content-card tb-toolbar" role="search">
      <input
        id="blacklist-search"
        v-model="searchQuery"
        class="tb-toolbar__search"
        type="search"
        placeholder="Search by IP…"
        aria-label="Search by IP"
        @keydown.enter="applySearch"
      />
      <select id="blacklist-server" v-model="serverFilter" aria-label="Edge">
        <option value="">All edges</option>
        <option v-for="server in serverOptions" :key="server.id" :value="String(server.id)">
          {{ server.name }}
        </option>
      </select>
      <select id="blacklist-site" v-model="siteFilter" aria-label="Site">
        <option value="">All sites</option>
        <option v-for="site in siteOptions" :key="site.id" :value="String(site.id)">
          {{ site.domain || `Site ${site.id}` }}
        </option>
      </select>
      <select id="blacklist-rule" v-model="ruleFilter" aria-label="Trigger rule">
        <option value="">All trigger rules</option>
        <option v-for="rule in availableTriggerRules" :key="rule.value" :value="rule.value">
          {{ rule.label }}
        </option>
      </select>
      <button class="tb-btn" type="button" @click="applySearch">Search</button>
      <span class="tb-toolbar__spacer" aria-hidden="true"></span>
      <button class="tb-btn tb-btn--danger" type="button" @click="flushAll">{{ serverFilter ? 'Flush edge' : 'Flush all' }}</button>
    </div>

    <div class="content-card table-card">
      <div class="card-title">
        <h3>Temporary blocks</h3>
        <span class="count-pill">
          {{ isLoading ? 'Loading…' : `${filteredEntries.length} items` }}
        </span>
      </div>
      <div class="table-wrap" :class="{ 'is-loading': isLoading }">
        <table v-table-labels class="blacklist-table table-stack" :aria-busy="isLoading">
          <thead>
            <tr>
              <th class="col-index">#</th>
              <th>IP address</th>
              <th>URL</th>
              <th>Geolocation</th>
              <th>Layer</th>
              <th>Trigger rule</th>
              <th>Blocked at</th>
              <th>TTL</th>
              <th>Remaining</th>
              <th>Edge</th>
              <th>Site</th>
              <th><span class="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="isLoading">
              <td class="table-status" colspan="12">
                <span class="table-status__spinner" aria-hidden="true"></span>
                Loading temporary blocks…
              </td>
            </tr>
            <tr v-else-if="!filteredEntries.length">
              <td class="table-status table-status--empty" colspan="12">
                No temporary blocks match the current filters.
              </td>
            </tr>
            <template v-else>
              <tr v-for="(entry, index) in filteredEntries" :key="entry.id">
                <td class="col-index">{{ index + 1 }}</td>
                <td>{{ entry.ipAddress }}</td>
                <td>{{ entry.url || '-' }}</td>
                <td>{{ entry.geolocation }}</td>
                <td>
                  <span class="layer-badge" :class="`layer-badge--${entry.layer}`" :title="entry.layer === 'l4' ? 'Enforced by the L4 firewall (Sparta XDP)' : 'Enforced by the L7 proxy (Athens)'">
                    {{ entry.layer === 'l4' ? 'L4' : 'L7' }}
                  </span>
                </td>
                <td>{{ triggerLabel(entry) }}</td>
                <td>{{ formatTimestamp(entry.createdAt) }}</td>
                <td>{{ formatTtl(entry.ttl) }}</td>
                <td>{{ formatRemainingTime(entry) }}</td>
                <td>{{ entry.server || '-' }}</td>
                <td>{{ siteLabel(entry) }}</td>
                <td>
                  <button
                    class="icon-danger-btn"
                    type="button"
                    aria-label="Unblock"
                    title="Unblock"
                    @click="removeEntry(entry.id)"
                  >
                    <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <polyline points="3 6 5 6 21 6"></polyline>
                      <path d="M19 6l-1 14H6L5 6"></path>
                      <path d="M10 11v6"></path>
                      <path d="M14 11v6"></path>
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                    </svg>
                  </button>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <div v-modal="closeBlockDialog" v-if="isBlockDialogOpen" class="dialog-backdrop" @click="closeBlockDialog">
      <div class="dialog-card" @click.stop>
        <div class="dialog-header">
          <h4>Block IP</h4>
          <button class="dialog-close" type="button" aria-label="Close dialog" @click="closeBlockDialog">
            <svg aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div class="dialog-grid">
          <div class="dialog-field">
            <label for="block-ip">IP address</label>
            <input
              id="block-ip"
              v-model="newBlock.ip"
              type="text"
              placeholder="192.168.1.10"
              required
            />
          </div>
          <div class="dialog-field">
            <label for="block-reason">Reason</label>
            <input
              id="block-reason"
              v-model="newBlock.reason"
              type="text"
              placeholder="Manual block"
            />
          </div>
          <div class="dialog-field">
            <label for="block-url">URL</label>
            <input
              id="block-url"
              v-model="newBlock.url"
              type="text"
              placeholder="e.g. /api/v1/health (optional)"
            />
          </div>
          <div class="dialog-field">
            <label for="block-server">Edge</label>
            <select id="block-server" v-model="newBlock.server">
              <option value="" disabled>Select server</option>
              <option v-for="server in servers" :key="server.id" :value="String(server.id)">
                {{ server.name }}
              </option>
            </select>
          </div>
          <div class="dialog-field">
            <label for="block-ttl">TTL</label>
            <input
              id="block-ttl"
              v-model="newBlock.ttl"
              type="text"
              placeholder="30m, 12h or 7d"
              required
            />
          </div>
          <div class="dialog-field">
            <label for="block-rule">Trigger rule</label>
            <select id="block-rule" v-model="newBlock.triggerRule">
              <option value="" disabled>Select trigger rule</option>
              <option value="waf-bruteforce">WAF-BruteForce</option>
              <option value="rate-limit">RateLimit</option>
              <option value="geo-block">GeoBlock</option>
              <option value="manual">Manual</option>
              <option value="custom">Customize</option>
            </select>
          </div>
          <div v-if="newBlock.triggerRule === 'custom'" class="dialog-field">
            <label for="block-custom-rule">Custom trigger rule</label>
            <div class="custom-rule-row">
              <input
                id="block-custom-rule"
                v-model="customTriggerRule"
                type="text"
                placeholder="Enter custom rule"
              />
            </div>
          </div>
        </div>
        <p v-if="validationError" class="validation-error" role="alert">{{ validationError }}</p>
        <div class="dialog-actions">
          <button class="danger-btn" type="button" @click="closeBlockDialog">Cancel</button>
          <button class="primary-btn" type="button" @click="createBlock">Block IP</button>
        </div>
      </div>
    </div>
    <ConfirmDialog
      v-model="isConfirmDialogOpen"
      :title="confirmTitle"
      :message="confirmMessage"
      :confirm-text="confirmConfirmText"
      cancel-text="Cancel"
      @confirm="handleConfirmDialog"
      @cancel="clearConfirmDialog"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from "vue";
import AnalyticsGroupNav from "@/components/AnalyticsGroupNav.vue";
import AppTopbarActions from "@/components/AppTopbarActions.vue";
import ConfirmDialog from "../ConfirmDialog.vue";
import { fetchServers } from "@/api/servers";
import { fetchSites } from "@/api/sites";
import {
  fetchBlacklistEntries,
  createBlacklistEntry,
  deleteBlacklistEntry,
  flushBlacklistEntries
} from "@/api/serverBlacklist";
import { notifyError, notifySuccess } from "@/utils/notify";
import { isValidIpOrCidr } from "@/utils/ipValidation";

const BLACKLIST_TITLE = "Temporary blocks";
const serverFilter = ref("");
const siteFilter = ref("");
const ruleFilter = ref("");
const searchQuery = ref("");
const isLoading = ref(false);
const isBlockDialogOpen = ref(false);
const validationError = ref("");
const customTriggerRule = ref("");
const isConfirmDialogOpen = ref(false);
const confirmAction = ref(null);
const confirmTargetId = ref(null);
const servers = ref([]);
const sites = ref([]);
const now = ref(Date.now());
let remainingTimeTimer = null;
const newBlock = ref({
  ip: "",
  reason: "",
  url: "",
  server: "",
  ttl: "",
  triggerRule: ""
});
const blacklistEntries = ref([]);

const selectedSite = computed(() =>
  sites.value.find((site) => String(site.id) === String(siteFilter.value)) || null,
);

const siteOptions = computed(() => {
  if (!serverFilter.value) return sites.value;
  return sites.value.filter((site) =>
    (site.serverIds || []).some((id) => String(id) === String(serverFilter.value)),
  );
});

const serverOptions = computed(() => {
  if (!selectedSite.value) return servers.value;
  const allowed = new Set((selectedSite.value.serverIds || []).map((id) => String(id)));
  return servers.value.filter((server) => allowed.has(String(server.id)));
});

const normalizeHost = (value) =>
  String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^www\./, "");

const entryHost = (url) => {
  const raw = String(url || "").trim();
  if (!raw) return "";
  try {
    const withScheme = raw.includes("://") ? raw : `https://${raw.replace(/^\/+/, "")}`;
    return normalizeHost(new URL(withScheme).hostname);
  } catch {
    return "";
  }
};

const entryMatchesSite = (entry, site) => {
  if (!site) return true;
  if (Number(entry.siteId) > 0) {
    return String(entry.siteId) === String(site.id);
  }
  const domain = normalizeHost(site.domain);
  if (!domain) return false;
  const host = entryHost(entry.url);
  if (host) {
    return host === domain || host.endsWith(`.${domain}`);
  }
  const url = String(entry.url || "").toLowerCase();
  return url.includes(domain);
};

const KNOWN_TRIGGER_LABELS = {
  l4ddos: "L4 DDOS",
  blacklist: "L7 Blocked List",
  geo: "Geo Location",
  antiheader: "Anti Header Setting",
  intervalfreqlimit: "Interval Freq Limit",
  secondaryfreqlimit: "Secondary Freq Limit",
  responsefreq: "Response Freq",
  useragent: "User Agent",
  anticc: "Anti CC",
  manual: "Manual",
};

const triggerRuleValue = (entry) => String(entry?.triggerRule || "manual").trim() || "manual";

const triggerRuleLabel = (value, entry) => {
  const key = String(value || "").trim() || "manual";
  if (key === "l4ddos" && entry?.reason) return entry.reason;
  return KNOWN_TRIGGER_LABELS[key] || key;
};

const triggerLabel = (entry) => triggerRuleLabel(triggerRuleValue(entry), entry);

/** Active blocks matching server/site/search — used to build the rule dropdown. */
const entriesForRuleOptions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  return blacklistEntries.value.filter((entry) => {
    if (isBlockExpired(entry)) return false;
    const matchesServer =
      !serverFilter.value || String(entry.serverId) === String(serverFilter.value);
    const matchesSite = entryMatchesSite(entry, selectedSite.value);
    const matchesQuery =
      !query ||
      entry.ipAddress.toLowerCase().includes(query) ||
      entry.geolocation.toLowerCase().includes(query) ||
      entry.reason.toLowerCase().includes(query) ||
      String(entry.url || "").toLowerCase().includes(query) ||
      entry.server?.toLowerCase().includes(query);
    return matchesServer && matchesSite && matchesQuery;
  });
});

const availableTriggerRules = computed(() => {
  const counts = new Map();
  for (const entry of entriesForRuleOptions.value) {
    const value = triggerRuleValue(entry);
    const current = counts.get(value) || { value, label: triggerRuleLabel(value, entry), count: 0 };
    current.count += 1;
    if (!KNOWN_TRIGGER_LABELS[value] && entry?.reason && value === "l4ddos") {
      current.label = entry.reason;
    }
    counts.set(value, current);
  }
  return [...counts.values()]
    .sort((a, b) => a.label.localeCompare(b.label))
    .map((item) => ({
      value: item.value,
      label: `${item.label} (${item.count})`,
    }));
});

const siteLabel = (entry) => {
  if (Number(entry?.siteId) > 0) {
    const site = sites.value.find((item) => String(item.id) === String(entry.siteId));
    return site?.domain || `Site ${entry.siteId}`;
  }
  return "-";
};

const filteredEntries = computed(() =>
  entriesForRuleOptions.value.filter((entry) => {
    if (!ruleFilter.value || ruleFilter.value === "all") return true;
    return triggerRuleValue(entry) === ruleFilter.value;
  }),
);

const formatTimestamp = (value) => {
  if (!value) return "-";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }
  const pad = (num) => String(num).padStart(2, "0");
  const year = parsed.getFullYear();
  const month = pad(parsed.getMonth() + 1);
  const day = pad(parsed.getDate());
  const hours = pad(parsed.getHours());
  const minutes = pad(parsed.getMinutes());
  const seconds = pad(parsed.getSeconds());
  return `${year}/${month}/${day} ${hours}:${minutes}:${seconds}`;
};

const isBlockExpired = (entry) => formatRemainingTime(entry) === "Expired";

const formatDurationSeconds = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(Number(totalSeconds) || 0));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;
  return `${seconds}s`;
};

const formatTtl = (value) => {
  const seconds = Number.parseInt(value, 10);
  return Number.isFinite(seconds) && seconds > 0 ? formatDurationSeconds(seconds) : "Default";
};

const TTL_UNITS = { s: 1, m: 60, h: 3600, d: 86400 };

const parseTtlSeconds = (value) => {
  const match = String(value || "").trim().toLowerCase().match(/^(\d+)\s*([smhd]?)$/);
  if (!match) return 0;
  return Number(match[1]) * TTL_UNITS[match[2] || "s"];
};

const remainingSecondsFor = (entry) => {
  if (!entry) return null;

  // Prefer server-anchored expiry captured at fetch time so browser clock skew
  // cannot make Remaining exceed TTL.
  const expiresAtMs = Number(entry.expiresAtMs);
  if (Number.isFinite(expiresAtMs) && expiresAtMs > 0) {
    return Math.ceil((expiresAtMs - now.value) / 1000);
  }

  const ttlSeconds = Number.parseInt(entry.ttl, 10);
  if (!Number.isFinite(ttlSeconds) || ttlSeconds <= 0) return null;

  const created = new Date(entry.createdAt);
  if (Number.isNaN(created.getTime())) return null;
  return Math.ceil((created.getTime() + ttlSeconds * 1000 - now.value) / 1000);
};

const formatRemainingTime = (entry) => {
  const remaining = remainingSecondsFor(entry);
  if (remaining == null) return "-";
  if (remaining <= 0) return "Expired";

  const ttlSeconds = Number.parseInt(entry?.ttl, 10);
  const capped =
    Number.isFinite(ttlSeconds) && ttlSeconds > 0
      ? Math.min(remaining, ttlSeconds)
      : remaining;
  return formatDurationSeconds(capped);
};

const loadServers = async () => {
  try {
    const list = await fetchServers();
    servers.value = Array.isArray(list) ? list : [];
  } catch (error) {
    notifyError(BLACKLIST_TITLE, error?.message || "The edge list could not be loaded.");
  }
};

const loadSites = async () => {
  try {
    const list = await fetchSites();
    sites.value = Array.isArray(list) ? list : [];
  } catch (error) {
    notifyError(BLACKLIST_TITLE, error?.message || "The site list could not be loaded.");
  }
};

const loadBlacklist = async () => {
  isLoading.value = true;
  try {
    const serverId = serverFilter.value ? Number(serverFilter.value) : undefined;
    const list = await fetchBlacklistEntries(serverId);
    const entries = Array.isArray(list) ? list : [];
    const fetchedAt = Date.now();
    blacklistEntries.value = entries.map((entry) => {
      const ttlSeconds = Number.parseInt(entry.ttl, 10);
      let remainingSeconds = Number(entry.remainingSeconds);
      if (!Number.isFinite(remainingSeconds) || remainingSeconds < 0) {
        const created = new Date(entry.createdAt || entry.expireAt || "");
        if (Number.isFinite(ttlSeconds) && ttlSeconds > 0 && !Number.isNaN(created.getTime())) {
          remainingSeconds = Math.ceil((created.getTime() + ttlSeconds * 1000 - fetchedAt) / 1000);
        } else {
          remainingSeconds = 0;
        }
      }
      if (Number.isFinite(ttlSeconds) && ttlSeconds > 0) {
        remainingSeconds = Math.min(remainingSeconds, ttlSeconds);
      }
      return {
        ...entry,
        siteId: Number(entry.siteId) || 0,
        ipAddress: entry.ipAddress || "",
        geolocation: entry.geolocation || (entry.triggerRule === "l4ddos" ? "-" : "Manual"),
        reason: entry.reason || "",
        url: entry.url || "",
        server: entry.server || "",
        ttl: entry.ttl || "",
        triggerRule: entry.triggerRule || "",
        // The panel reports which data plane enforces the block; older panels did not.
        layer: entry.layer || (entry.triggerRule === "l4ddos" ? "l4" : "l7"),
        remainingSeconds,
        // Anchor countdown to local receipt time using server-reported remaining.
        expiresAtMs: fetchedAt + Math.max(0, remainingSeconds) * 1000,
      };
    });
  } catch (error) {
    blacklistEntries.value = [];
    notifyError(BLACKLIST_TITLE, error?.message || "The temporary blocks could not be loaded.");
  } finally {
    isLoading.value = false;
  }
};

const resetFilters = () => {
  serverFilter.value = "";
  siteFilter.value = "";
  ruleFilter.value = "";
  searchQuery.value = "";
};

const applySearch = () => {
  searchQuery.value = searchQuery.value.trim();
};

const blockIp = () => {
  newBlock.value = {
    ip: "",
    reason: "",
    url: "",
    server: "",
    ttl: "",
    triggerRule: ""
  };
  validationError.value = "";
  customTriggerRule.value = "";
  isBlockDialogOpen.value = true;
};

const closeBlockDialog = () => {
  isBlockDialogOpen.value = false;
  validationError.value = "";
  customTriggerRule.value = "";
};

const createBlock = async () => {
  const ipAddress = newBlock.value.ip.trim();
  if (!ipAddress || !newBlock.value.ttl.trim()) {
    validationError.value = "IP address and TTL are required.";
    return;
  }
  if (!isValidIpOrCidr(ipAddress)) {
    validationError.value = "Enter a valid IPv4 or IPv6 address.";
    return;
  }
  const ttlSeconds = parseTtlSeconds(newBlock.value.ttl);
  if (!ttlSeconds) {
    validationError.value = "TTL must be a number with an optional unit: 90s, 30m, 12h or 7d.";
    return;
  }
  if (!newBlock.value.server) {
    validationError.value = "Please select an edge.";
    return;
  }
  if (newBlock.value.triggerRule === "custom" && !customTriggerRule.value.trim()) {
    validationError.value = "Please enter a custom trigger rule.";
    return;
  }

  const serverId = Number(newBlock.value.server);
  if (!serverId) {
    validationError.value = "Please select an edge.";
    return;
  }

  const serverName = servers.value.find((server) => server.id === serverId)?.name || "";
  const reason = newBlock.value.reason.trim() || "Manual block";
  const triggerRule = customTriggerRule.value.trim() || newBlock.value.triggerRule || "manual";

  validationError.value = "";
  try {
    await createBlacklistEntry({
      serverId,
      siteId: siteFilter.value ? Number(siteFilter.value) : undefined,
      ipAddress,
      geolocation: "Manual",
      reason,
      url: newBlock.value.url.trim() || "",
      server: serverName,
      ttl: String(ttlSeconds),
      triggerRule
    });
    await loadBlacklist();
    notifySuccess(BLACKLIST_TITLE, "The blocked list entry is successfully created.");
    closeBlockDialog();
  } catch (error) {
    notifyError(BLACKLIST_TITLE, error?.message || "The blocked list entry could not be created.");
  }
};

const flushAll = () => {
  confirmAction.value = "flush";
  confirmTargetId.value = null;
  isConfirmDialogOpen.value = true;
};

const removeEntry = (entryId) => {
  confirmAction.value = "remove";
  confirmTargetId.value = entryId;
  isConfirmDialogOpen.value = true;
};

const flushScopeLabel = computed(() => {
  if (!serverFilter.value) return "every edge";
  const server = servers.value.find((item) => String(item.id) === String(serverFilter.value));
  return server?.name || server?.ip || `edge #${serverFilter.value}`;
});

const confirmTitle = computed(() => {
  if (confirmAction.value === "flush") {
    return serverFilter.value ? `Flush temporary blocks on ${flushScopeLabel.value}` : "Flush temporary blocks on every edge";
  }
  if (confirmAction.value === "remove") return "Remove temporary block";
  return "Confirm action";
});

const confirmMessage = computed(() => {
  if (confirmAction.value === "flush") {
    const siteNote = siteFilter.value ? " The site filter does not apply — blocks for every site on that scope are removed." : "";
    return `This removes all temporary blocks on ${flushScopeLabel.value} immediately; blocked clients can reconnect.${siteNote}`;
  }
  if (confirmAction.value === "remove") {
    return "Are you sure you want to remove this temporary block?";
  }
  return "Are you sure you want to continue?";
});

const confirmConfirmText = computed(() => {
  if (confirmAction.value === "flush") return "Flush";
  if (confirmAction.value === "remove") return "Remove";
  return "Confirm";
});

const handleConfirmDialog = async () => {
  try {
    if (confirmAction.value === "flush") {
      await flushBlacklistEntries(serverFilter.value ? Number(serverFilter.value) : undefined);
      notifySuccess(BLACKLIST_TITLE, `Temporary blocks flushed on ${flushScopeLabel.value}.`);
    } else if (confirmAction.value === "remove") {
      await deleteBlacklistEntry(confirmTargetId.value);
      notifySuccess(BLACKLIST_TITLE, "The temporary block is successfully removed.");
    }
    await loadBlacklist();
  } catch (error) {
    notifyError(BLACKLIST_TITLE, error?.message || "The blocked list could not be updated.");
  }
  clearConfirmDialog();
};

onMounted(async () => {
  await Promise.all([loadServers(), loadSites()]);
  await loadBlacklist();

  // Update "Remaining Time" column reactively without needing a full page reload.
  if (!remainingTimeTimer) {
    remainingTimeTimer = window.setInterval(() => {
      now.value = Date.now();
    }, 1000);
  }
});

watch(serverFilter, async () => {
  if (siteFilter.value && !siteOptions.value.some((site) => String(site.id) === String(siteFilter.value))) {
    siteFilter.value = "";
  }
  await loadBlacklist();
});

watch(siteFilter, () => {
  if (serverFilter.value && !serverOptions.value.some((server) => String(server.id) === String(serverFilter.value))) {
    serverFilter.value = "";
  }
});

watch(availableTriggerRules, (rules) => {
  if (!ruleFilter.value || ruleFilter.value === "all") return;
  if (!rules.some((rule) => rule.value === ruleFilter.value)) {
    ruleFilter.value = "";
  }
});

const clearConfirmDialog = () => {
  isConfirmDialogOpen.value = false;
  confirmAction.value = null;
  confirmTargetId.value = null;
};

onBeforeUnmount(() => {
  if (remainingTimeTimer) {
    clearInterval(remainingTimeTimer);
    remainingTimeTimer = null;
  }
});
</script>

<style scoped>
.layer-badge {
  display: inline-block;
  padding: 1px 6px;
  border-radius: var(--radius-xs, 4px);
  font-family: var(--font-mono, 'JetBrains Mono', ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.layer-badge--l4 {
  color: var(--dorian-l4, #6b9fd4);
  background: color-mix(in srgb, var(--dorian-l4, #6b9fd4) 14%, transparent);
}

.layer-badge--l7 {
  color: var(--dorian-l7, #b48ce0);
  background: color-mix(in srgb, var(--dorian-l7, #b48ce0) 14%, transparent);
}

.servers-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.content-card {
  background: var(--app-surface);
  border: 0.5px solid var(--app-border);
  border-radius: var(--radius-lg, 12px);
  box-shadow: none;
  padding: 0;
}

.content-card h2 {
  font-size: var(--type-section-title);
  font-weight: 600;
  color: #1a202c;
  margin: 0 0 12px 0;
}

.content-card p {
  margin: 0;
  color: #4a5568;
  font-size: var(--type-base);
}

.filter-card {
  padding-bottom: 20px;
}

.filter-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.filter-header h3 {
  margin: 0;
  font-size: var(--type-section-title);
  font-weight: 600;
  color: #1f2937;
}

.filter-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
}

.filter-field label {
  font-size: var(--type-caption);
  color: var(--app-text-muted, #718096);
  font-weight: 500;
}

.filter-field input,
.filter-field select {
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: var(--radius-lg);
  padding: 10px 12px;
  font-size: var(--type-base);
  background: white;
  color: #1a202c;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.filter-field input:focus,
.filter-field select:focus {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 60%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 15%, transparent);
}

.filter-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 1 220px;
  min-width: 200px;
}

.search-group {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.search-group input,
.search-group select {
  flex: 1 1 200px;
  min-width: 180px;
}

.success-btn {
  /* neutral outline from theme.css */
}

.icon-danger-btn {
  width: 34px;
  height: 34px;
  border-radius: var(--radius-md);
  border: 1px solid rgba(239, 68, 68, 0.6);
  background: rgba(254, 242, 242, 0.9);
  color: #b91c1c;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  padding: 0;
}

.icon-danger-btn svg {
  width: 18px;
  height: 18px;
}

.icon-danger-btn:hover {
  border-color: rgba(220, 38, 38, 0.8);
  color: #991b1b;
  background: rgba(239, 68, 68, 0.16);
}

.primary-btn,
.danger-btn {
  /* colors from theme.css */
}

.dialog-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  z-index: 1000;
}

.dialog-card {
  width: 100%;
  max-width: 620px;
  background: white;
  border-radius: 18px;
  box-shadow: 0 24px 48px rgba(15, 23, 42, 0.2);
  border: 1px solid rgba(226, 232, 240, 0.9);
  padding: 24px;
}

.dialog-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16px;
}

.dialog-header h4 {
  margin: 0;
  font-size: var(--type-metric-value);
  font-weight: 600;
  color: #1f2937;
}

.dialog-close {
  border: none;
  background: rgba(148, 163, 184, 0.15);
  color: #475569;
  width: 32px;
  height: 32px;
  border-radius: var(--radius-lg);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}

.dialog-close:hover {
  background: rgba(148, 163, 184, 0.25);
  color: #1f2937;
}

.dialog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}

.dialog-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.dialog-field label {
  font-size: var(--type-caption);
  color: var(--app-text-muted, #718096);
  font-weight: 500;
}

.dialog-field input,
.dialog-field select {
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: var(--radius-lg);
  padding: 10px 12px;
  font-size: var(--type-base);
  background: white;
  color: #1a202c;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.dialog-field input:focus,
.dialog-field select:focus {
  border-color: color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 60%, transparent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dorian-viper-400, var(--app-accent)) 15%, transparent);
}

.custom-rule-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.custom-rule-row input {
  flex: 1 1 220px;
}

.dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 18px;
}

.validation-error {
  margin: 14px 0 0 0;
  color: #b91c1c;
  font-size: var(--type-base);
}

.table-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.card-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-bottom: 0.5px solid var(--app-border);
}

.card-title h3 {
  margin: 0;
  font-size: var(--type-section-title);
  font-weight: 600;
  color: var(--app-heading);
}

.count-pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  background: var(--app-surface-muted);
  color: var(--app-text-muted);
}

.table-wrap {
  overflow-x: auto;
}

.blacklist-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 760px;
}

.blacklist-table thead,
.blacklist-table thead th {
  background: transparent !important;
}

.blacklist-table th,
.blacklist-table td {
  text-align: left;
  padding: 10px 16px;
  font-size: 13px;
  color: var(--app-text);
  border-bottom: 0.5px solid var(--app-border);
  white-space: nowrap;
}

.blacklist-table th {
  font-family: var(--font-label);
  font-size: var(--type-label, 10px);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--app-text-muted);
  font-weight: 600;
}

.blacklist-table .col-index {
  width: 52px;
  padding-right: 8px;
  color: var(--app-text-muted, #94a3b8);
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  white-space: nowrap;
}

.table-status,
.blacklist-table td.table-status {
  padding: 28px 16px !important;
  text-align: center;
  color: var(--app-text-muted, #94a3b8);
  font-size: var(--type-base);
}

.table-status__spinner {
  display: inline-block;
  width: 14px;
  height: 14px;
  margin-right: 8px;
  border: 2px solid color-mix(in srgb, var(--app-text-muted, #94a3b8) 35%, transparent);
  border-top-color: var(--dorian-viper-500, #2e9e6c);
  border-radius: 50%;
  vertical-align: -2px;
  animation: blacklist-spin 0.7s linear infinite;
}

@keyframes blacklist-spin {
  to {
    transform: rotate(360deg);
  }
}

.table-wrap.is-loading {
  min-height: 120px;
}

.tb-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 12px 14px;
}

.tb-toolbar input,
.tb-toolbar select {
  height: 34px;
  min-width: 0;
  padding: 0 10px;
  border: 0.5px solid var(--app-border-strong);
  border-radius: var(--radius-sm, 6px);
  background: var(--app-input-bg, var(--app-surface));
  color: var(--app-text);
  font: inherit;
  font-size: 13px;
  outline: none;
}

.tb-toolbar input:focus,
.tb-toolbar select:focus {
  border-color: var(--dorian-viper-400, var(--app-accent));
}

.tb-toolbar input::placeholder {
  color: var(--app-text-muted);
}

.blacklist-table tbody tr:last-child td {
  border-bottom: none;
}

.servers-view .content-card.table-card {
  padding: 0 !important;
}

.servers-view .content-card.tb-toolbar {
  padding: 12px 14px !important;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.tb-toolbar__search {
  flex: 1 1 220px;
}

.tb-toolbar select {
  flex: 0 1 170px;
}

.tb-toolbar__spacer {
  flex: 1 1 auto;
}

.tb-btn {
  height: 34px;
  padding: 0 14px;
  border-radius: var(--radius-md, 8px);
  border: 0.5px solid var(--app-border-strong, var(--app-border));
  background: var(--app-surface);
  color: var(--app-text);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.tb-btn:hover {
  background: var(--app-surface-muted);
}

.tb-btn--danger {
  color: var(--dorian-danger, #e15241);
}

@media (max-width: 640px) {
  .tb-toolbar select,
  .tb-toolbar__search {
    flex: 1 1 100%;
  }

  .tb-toolbar__spacer {
    display: none;
  }
}
</style>

