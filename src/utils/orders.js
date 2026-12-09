export const ORDER_PURPOSES = [
  {
    id: 'site_own',
    title: 'Site protection · own edge',
    hint: 'Websites hosted on your server. Web attack protection (L7), L4 optional.',
  },
  {
    id: 'site_platform',
    title: 'Site protection · platform edge',
    hint: 'Your websites behind Dorian edges. Just point your domain — nothing to install.',
  },
  {
    id: 'edge',
    title: 'Edge protection',
    hint: 'Network flood protection (L4) for any service on your server. No websites.',
  },
  {
    id: 'edge_site',
    title: 'Edge + site protection',
    hint: 'Full protection on your server: network floods (L4) and websites (L7).',
  },
]

export const ORDER_STATUS = {
  draft: { label: 'Draft', tone: 'muted', stage: 'draft', hint: 'Not submitted yet' },
  awaiting_payment: { label: 'Awaiting payment', tone: 'warn', stage: 'progress', hint: 'Invoice issued · waiting for transfer' },
  awaiting_setup: { label: 'Paid · awaiting setup', tone: 'info', stage: 'progress', hint: 'Payment confirmed · setup not started' },
  provisioning: { label: 'Setting up', tone: 'info', stage: 'progress', hint: 'Installing or licensing edges and sites' },
  active: { label: 'Completed', tone: 'ok', stage: 'done', hint: 'Setup finished · services are live' },
  cancelled: { label: 'Cancelled', tone: 'muted', stage: 'cancelled', hint: 'No further action' },
}

export const ORDER_STAGES = [
  { id: 'draft', label: 'Drafts', statuses: ['draft'] },
  { id: 'progress', label: 'In progress', statuses: ['awaiting_payment', 'awaiting_setup', 'provisioning'] },
  { id: 'done', label: 'Completed', statuses: ['active'] },
  { id: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
]

export const LICENSE_STATUS = {
  active: { label: 'Active', tone: 'ok' },
  past_due: { label: 'Past due', tone: 'warn' },
  expired: { label: 'Expired', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'muted' },
}

// Edge licenses are one row per layer (L4, L7). Unified only appears on rows
// from before the per-layer split.
export const LICENSE_KIND_LABEL = {
  L4: 'Edge · L4',
  L7: 'Edge · L7',
  Unified: 'Edge · L4 + L7',
  SITE_OWN: 'Site · own edge',
  SITE_PLATFORM: 'Site · platform',
  SHIELD: 'Site · Proxy Shield add-on',
}

// A Proxy Shield add-on (scope "shield") belongs to a site: it is listed,
// named and opened like the site's own license.
export const isSiteScope = (scope) => scope === 'site' || scope === 'shield'

// licenseTargetRoute opens the site (on its Shield tab for the add-on) or the edge.
export const licenseTargetRoute = (license) => {
  if (license?.scope === 'shield') return { name: 'site-settings', query: { siteId: String(license.targetId), tab: 'shield' } }
  if (license?.scope === 'site') return { name: 'site-settings', query: { siteId: String(license.targetId) } }
  return { name: 'server-settings', query: { server: String(license?.targetId) } }
}

export const purposeTitle = (purpose) => {
  if (purpose === 'addon') return 'Add-on'
  if (purpose === 'renewal') return 'Renewal'
  return ORDER_PURPOSES.find((p) => p.id === purpose)?.title || purpose
}

export const orderStatusMeta = (order) => {
  if (order?.status === 'provisioning' && order?.error) {
    return { label: 'Setup failed', tone: 'danger', stage: 'progress', hint: 'Setup stopped · needs operator attention' }
  }
  return ORDER_STATUS[order?.status] || { label: order?.status || '—', tone: 'muted', stage: '', hint: '' }
}

export const formatMoney = (value, currency = 'USD') => {
  const amount = Number(value) || 0
  try {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

export const formatDate = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export const formatDateTime = (value) => {
  if (!value) return '—'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export const periodLabel = (period) => (period === 'month' ? 'Monthly' : 'Annual')

export const daysUntil = (value) => {
  const t = Date.parse(value)
  if (!Number.isFinite(t)) return null
  return Math.ceil((t - Date.now()) / 86_400_000)
}

export const orderSummary = (order) => {
  const edgeList = order?.details?.edges || []
  const siteList = order?.details?.sites || []
  const upgrades = order?.details?.upgradeServerIds?.length || 0
  const renewals = order?.details?.renewLicenseIds?.length || 0
  const shields = order?.details?.shieldSiteIds?.length || 0
  const parts = []
  if (edgeList.length) {
    const registered = edgeList.filter((e) => e.serverId).length
    const fresh = edgeList.length - registered
    if (fresh && registered) parts.push(`${fresh} new edge${fresh === 1 ? '' : 's'} · ${registered} registered`)
    else if (registered) parts.push(`${registered} registered edge${registered === 1 ? '' : 's'}`)
    else parts.push(`${edgeList.length} edge${edgeList.length === 1 ? '' : 's'}`)
  }
  if (siteList.length) {
    const registered = siteList.filter((s) => s.siteId).length
    const fresh = siteList.length - registered
    if (fresh && registered) parts.push(`${fresh} new site${fresh === 1 ? '' : 's'} · ${registered} registered`)
    else if (registered) parts.push(`${registered} registered site${registered === 1 ? '' : 's'}`)
    else parts.push(`${siteList.length} site${siteList.length === 1 ? '' : 's'}`)
  }
  if (upgrades) parts.push(`${upgrades} L4 upgrade${upgrades === 1 ? '' : 's'}`)
  if (shields) parts.push(`Proxy Shield on ${shields} site${shields === 1 ? '' : 's'}`)
  if (renewals) parts.push(`${renewals} license${renewals === 1 ? '' : 's'}`)
  return parts.join(' · ') || '—'
}
