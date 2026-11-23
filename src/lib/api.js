const BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/$/, '')
let accessToken = null
export function setToken(value) { accessToken = value }
export async function api(path, options = {}) {
  const multipart = options.body instanceof FormData
  const response = await fetch(`${BASE}${path}`, { ...options, headers: { ...(!multipart ? { 'Content-Type': 'application/json' } : {}), ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}), ...options.headers } })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const detail = data.detail || data.message
    const error = new Error((Array.isArray(detail) ? detail.map(item => item.msg).join('; ') : detail) || `Request failed (${response.status}). Please try again.`)
    error.status = response.status
    throw error
  }
  return data
}
export function post(path, data) { return api(path, { method: 'POST', body: JSON.stringify(data) }) }
export function formatDate(date) { return date ? new Date(date).toLocaleString() : '—' }
export function formatYield(value) { return value != null && Number.isFinite(Number(value)) ? Number(value).toLocaleString(undefined, { maximumFractionDigits: 3 }) : '—' }
