import { apiRequest } from './client'

export const fetchShieldSettings = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield`)

export const updateShieldSettings = async (siteId, payload) =>
  apiRequest(`/sites/${siteId}/shield`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const fetchShieldOverview = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/overview`)

export const fetchShieldUserBlocks = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/user-blocks`)

export const createShieldUserBlock = async (siteId, payload) =>
  apiRequest(`/sites/${siteId}/shield/user-blocks`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const deleteShieldUserBlock = async (siteId, blockId) =>
  apiRequest(`/sites/${siteId}/shield/user-blocks/${blockId}`, {
    method: 'DELETE',
  })

const windowQuery = ({ hours = 0, limit = 0 } = {}) => {
  const params = new URLSearchParams()
  if (hours) params.set('hours', String(hours))
  if (limit) params.set('limit', String(limit))
  const qs = params.toString()
  return qs ? `?${qs}` : ''
}

export const fetchShieldSharingEvents = async (siteId, opts) =>
  apiRequest(`/sites/${siteId}/shield/sharing-events${windowQuery(opts)}`)

export const createShieldSharingEvent = async (siteId, payload) =>
  apiRequest(`/sites/${siteId}/shield/sharing-events`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const fetchShieldClosedUsers = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/closed-users`)

export const reopenShieldClosedUser = async (siteId, closedId) =>
  apiRequest(`/sites/${siteId}/shield/closed-users/${closedId}/reopen`, {
    method: 'POST',
  })

export const fetchShieldMacScans = async (siteId, opts) =>
  apiRequest(`/sites/${siteId}/shield/mac-scans${windowQuery(opts)}`)

export const fetchShieldFilters = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/filters`)

export const createShieldFilter = async (siteId, payload) =>
  apiRequest(`/sites/${siteId}/shield/filters`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

export const updateShieldFilter = async (siteId, filterId, payload) =>
  apiRequest(`/sites/${siteId}/shield/filters/${filterId}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  })

export const deleteShieldFilter = async (siteId, filterId) =>
  apiRequest(`/sites/${siteId}/shield/filters/${filterId}`, {
    method: 'DELETE',
  })

/** `dryRun`: true = dry-run matches only, false = enforced only, null = both. */
export const fetchShieldDecisions = async (
  siteId,
  { ip = '', decision = '', blocked = false, dryRun = null, hours = 0, limit = 0 } = {},
) => {
  const params = new URLSearchParams()
  if (ip) params.set('ip', ip)
  if (decision) params.set('decision', decision)
  if (blocked) params.set('blocked', '1')
  if (dryRun !== null) params.set('dry', dryRun ? '1' : '0')
  if (hours) params.set('hours', String(hours))
  if (limit) params.set('limit', String(limit))
  const qs = params.toString()
  return apiRequest(`/sites/${siteId}/shield/decisions${qs ? `?${qs}` : ''}`)
}

export const createShieldDecision = async (siteId, payload) =>
  apiRequest(`/sites/${siteId}/shield/decisions`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })

/** Decision counts per kind. Enforced refusals by default; `dryRun` returns dry-run matches only. */
export const fetchShieldDecisionSummary = async (siteId, { hours = 24, dryRun = false } = {}) => {
  const params = new URLSearchParams({ hours: String(hours) })
  if (dryRun) params.set('dry', '1')
  return apiRequest(`/sites/${siteId}/shield/decision-summary?${params}`)
}

export const fetchShieldTopIps = async (siteId, { hours = 24, limit = 15 } = {}) =>
  apiRequest(`/sites/${siteId}/shield/decision-top-ips?hours=${hours}&limit=${limit}`)

export const runShieldCLI = async (siteId, command) =>
  apiRequest(`/sites/${siteId}/shield/cli`, {
    method: 'POST',
    body: JSON.stringify({ command }),
  })

export const fetchShieldCLIAudit = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/cli-audit`)

export const askShieldAssistant = async (siteId, question) =>
  apiRequest(`/sites/${siteId}/shield/ask`, {
    method: 'POST',
    body: JSON.stringify({ question }),
  })

export const fetchShieldTraffic = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/traffic`)

export const fetchShieldBackups = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/backups`)

export const createShieldBackup = async (siteId) =>
  apiRequest(`/sites/${siteId}/shield/backups`, { method: 'POST' })

export const restoreShieldBackup = async (siteId, backupId) =>
  apiRequest(`/sites/${siteId}/shield/backups/${backupId}/restore`, {
    method: 'POST',
  })
