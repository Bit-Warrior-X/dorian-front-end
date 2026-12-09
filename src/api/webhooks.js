import { apiRequest } from './client'

const base = '/api/v1/webhooks'

export const listWebhooks = async () => apiRequest(base)

export const createWebhook = async (payload) =>
  apiRequest(base, { method: 'POST', body: JSON.stringify(payload) })

export const updateWebhook = async (id, payload) =>
  apiRequest(`${base}/${id}`, { method: 'PUT', body: JSON.stringify(payload) })

export const deleteWebhook = async (id) => apiRequest(`${base}/${id}`, { method: 'DELETE' })

export const testWebhook = async (id) => apiRequest(`${base}/${id}/test`, { method: 'POST', body: '{}' })

export const rotateWebhookSecret = async (id) =>
  apiRequest(`${base}/${id}/rotate-secret`, { method: 'POST', body: '{}' })

export const listWebhookDeliveries = async (id) => apiRequest(`${base}/${id}/deliveries`)
