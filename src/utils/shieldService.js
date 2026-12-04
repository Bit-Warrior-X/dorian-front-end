export const SHIELD_SERVICE_TYPES = [
  {
    value: 'general',
    label: 'General',
    hint: 'Any HTTP service. Every Shield control is available.',
  },
  {
    value: 'website',
    label: 'Website',
    hint: 'Sites and web apps visited in a browser. Device-ID scan protection is hidden.',
  },
  {
    value: 'api',
    label: 'API',
    hint: 'REST, GraphQL and app back-ends. Device-ID scan protection is hidden.',
  },
  {
    value: 'streaming',
    label: 'Streaming',
    hint: 'Video, audio and IPTV/OTT delivery, including set-top-box portals.',
  },
]

export const normalizeShieldService = (value) => {
  const v = String(value || '').toLowerCase()
  return SHIELD_SERVICE_TYPES.some((t) => t.value === v) ? v : 'general'
}

export const shieldServiceLabel = (value) =>
  SHIELD_SERVICE_TYPES.find((t) => t.value === normalizeShieldService(value))?.label || 'General'

/** Device-ID (MAC) scans only exist on set-top-box style portals. */
export const shieldServiceUsesDeviceIds = (value) => {
  const v = normalizeShieldService(value)
  return v === 'general' || v === 'streaming'
}

/** Settings patch applied when the service type changes. */
export const shieldServicePatch = (value) => {
  const serviceType = normalizeShieldService(value)
  return shieldServiceUsesDeviceIds(serviceType) ? { serviceType } : { serviceType, macScanEnabled: false }
}
