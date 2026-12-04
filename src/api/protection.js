import { apiRequest } from './client'

/** Simulate whether a request would pass or be blocked by WAF + Proxy Shield. */
export const checkSiteProtection = async (siteId, payload) =>
  apiRequest(`/sites/${siteId}/protection/check`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
