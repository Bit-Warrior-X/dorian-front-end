// Proxy Shield is an opt-in add-on per site. With it off, the site still has
// the WAF and its general rules (access mode, scanner traps, network and
// request filters). With it on, the chosen profile adds application checks.

export const SHIELD_PROFILES = [
  {
    value: 'xtream',
    label: 'Xtream / IPTV panel',
    hint: 'Xtream Codes or XUI: account sharing, user blocks, device-ID (MAG) scans, stream and API limits.',
  },
]

/** Choices for the add-on picker: Off plus every profile. */
export const SHIELD_ADDON_CHOICES = [
  {
    value: 'off',
    label: 'Off',
    hint: 'The WAF and its general rules protect this site. Right for websites, APIs and most apps.',
  },
  ...SHIELD_PROFILES,
]

export const normalizeShieldProfile = (value) => {
  const v = String(value || '').toLowerCase()
  return SHIELD_PROFILES.some((p) => p.value === v) ? v : SHIELD_PROFILES[0].value
}

/** 'off' or the active profile id. */
export const shieldAddonChoice = (settings) =>
  settings?.enabled ? normalizeShieldProfile(settings.profile) : 'off'

export const shieldAddonLabel = (settings) =>
  SHIELD_ADDON_CHOICES.find((c) => c.value === shieldAddonChoice(settings))?.label || 'Off'

/** Settings patch for a picker choice. */
export const shieldAddonPatch = (choice, settings) =>
  choice === 'off'
    ? { enabled: false, profile: normalizeShieldProfile(settings?.profile) }
    : { enabled: true, profile: normalizeShieldProfile(choice) }

/** Xtream checks (sharing, user blocks, device-ID scans, streams) are active. */
export const shieldUsesXtream = (settings) => shieldAddonChoice(settings) === 'xtream'
