/** Edge `report_shield_decision` codes (PROXY_SHIELD_EDGE_IMPLEMENTATION §5.13). */
const SHIELD_DECISION_LABELS = {
  maintenance: 'Maintenance (503)',
  whitelist_only: 'Whitelist-only gate',
  whitelist: 'Whitelist-only gate',
  direct_ip: 'Direct-IP request',
  trap: 'Scanner trap',
  filter: 'Request filter',
  ban: 'Auto-ban',
  smart: 'Smart score',
  country: 'Country block',
  asn: 'ASN deny list',
  nettype: 'VPN / Tor / datacenter',
  rate_limit: 'Rate limit',
  ratelimit: 'Rate limit',
  stream_limit: 'Stream limit',
  user_block: 'Blocked user',
  sharing: 'Account sharing',
  mac_scan: 'Device-ID scan',
  attack: 'Attack mode',
  allow: 'Allowed',
}

export const shieldDecisionLabel = (decision) =>
  SHIELD_DECISION_LABELS[decision] ||
  String(decision || 'Unknown')
    .replace(/[_-]+/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())

/** Sorted `[decision, count]` pairs, excluding `allow`. */
export const shieldRefusalEntries = (summary) =>
  Object.entries(summary && typeof summary === 'object' ? summary : {})
    .filter(([key]) => key !== 'allow')
    .map(([key, count]) => [key, Number(count) || 0])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1])
