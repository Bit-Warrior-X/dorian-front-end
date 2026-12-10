/** Built-in L7 protection profiles (match backend store names/keys). */

export const PROTECTION_KEYS = Object.freeze({
  OFF: 'off',
  ESSENTIAL: 'essential',
  STANDARD: 'standard',
  STRICT: 'strict',
  CUSTOM: 'custom',
})

export const PROTECTION_PROFILE_META = Object.freeze([
  {
    key: PROTECTION_KEYS.OFF,
    label: 'Off',
    promise: 'Pass traffic with no WAF rules.',
  },
  {
    key: PROTECTION_KEYS.ESSENTIAL,
    label: 'Essential',
    promise: 'Basic flood, scanner, and scraper cover.',
  },
  {
    key: PROTECTION_KEYS.STANDARD,
    label: 'Standard',
    promise: 'Recommended default for most sites.',
  },
  {
    key: PROTECTION_KEYS.STRICT,
    label: 'Strict',
    promise: 'Tighter limits for high-risk or under-attack sites.',
  },
])

export const BLOCK_STYLES = Object.freeze([
  {
    id: 'soft',
    label: 'Soft',
    hint: 'Return an error page to the client (Deny). Best default for most sites.',
    behavior: 'Deny',
  },
  {
    id: 'hard',
    label: 'Hard',
    hint: 'Close the TCP connection immediately (Drop). No response body is sent.',
    behavior: 'Drop',
  },
  {
    id: 'ban',
    label: 'Ban',
    hint: 'Drop the request and temporarily block the source IP at the edge.',
    behavior: 'Drop+Block',
  },
])

export function profileKeyFromName(name) {
  const trimmed = String(name || '').trim()
  if (trimmed === 'Protection — Off') return PROTECTION_KEYS.OFF
  if (trimmed === 'Protection — Essential') return PROTECTION_KEYS.ESSENTIAL
  if (trimmed === 'Protection — Standard') return PROTECTION_KEYS.STANDARD
  if (trimmed === 'Protection — Strict') return PROTECTION_KEYS.STRICT
  return ''
}

export function resolveSiteProtectionKey(site, profiles = []) {
  if (!site?.wafId) return PROTECTION_KEYS.OFF
  const fromName = profileKeyFromName(site.wafName)
  if (fromName) return fromName
  const match = (profiles || []).find((p) => Number(p.wafRuleId) === Number(site.wafId))
  if (match?.key) return match.key
  return PROTECTION_KEYS.CUSTOM
}

export function behaviorToBlockStyle(behavior) {
  if (behavior === 'Drop+Block' || behavior === 'Drop + Block') return 'ban'
  if (behavior === 'Drop') return 'hard'
  return 'soft'
}

export function blockStyleToBehavior(style) {
  const found = BLOCK_STYLES.find((item) => item.id === style)
  return found ? found.behavior : 'Deny'
}

// Display name for a WAF rule set. Stored names keep the "Protection — X"
// form (the API matches on them); people read "Standard protection", and a
// site copy "Protection — Strict - a.com" as "Strict protection · a.com".
export function displayRuleSetName(name) {
  const raw = String(name ?? '').trim()
  if (!raw) return ''
  const m = /^Protection\s+—\s+(Off|Essential|Standard|Strict)(?:\s+-\s+(.+))?$/.exec(raw)
  if (!m) return raw
  const base = m[1] === 'Off' ? 'Protection off' : `${m[1]} protection`
  return m[2] ? `${base} · ${m[2]}` : base
}
