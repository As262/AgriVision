const STORAGE_KEY = 'agrivision-google-redirect'
const MAX_AGE_MS = 10 * 60 * 1000
const INVALID = 'This Google sign-in attempt is invalid or expired. Please start again.'

function randomValue() {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('')
}

export function createGoogleRedirect(clientId, role, { storage = sessionStorage, origin = location.origin, now = Date.now() } = {}) {
  if (typeof clientId !== 'string' || !clientId.trim()) throw new Error('Google sign-in is not configured.')
  if (!['farmer', 'citizen'].includes(role)) throw new Error('Choose a farmer or citizen account.')
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  const state = randomValue()
  const nonce = randomValue()
  const redirectOrigin = new URL(origin)
  if (!['https:', 'http:'].includes(redirectOrigin.protocol)) throw new Error('Google sign-in requires a valid website address.')
  try { storage.setItem(STORAGE_KEY, JSON.stringify({ state, nonce, role, created: now })) }
  catch { throw new Error('Google redirect sign-in needs session storage. Allow site storage or use email and password.') }
  url.search = new URLSearchParams({ client_id: clientId.trim(), redirect_uri: `${redirectOrigin.origin}/login`, response_type: 'id_token', response_mode: 'fragment', scope: 'openid email profile', state, nonce, prompt: 'select_account' }).toString()
  return url.toString()
}

export function consumeGoogleRedirect(hash, { storage = sessionStorage, now = Date.now() } = {}) {
  const parameters = new URLSearchParams(String(hash || '').replace(/^#/, ''))
  if (!parameters.has('id_token') && !parameters.has('error')) return null
  let attempt
  try {
    const raw = storage.getItem(STORAGE_KEY)
    storage.removeItem(STORAGE_KEY)
    attempt = raw ? JSON.parse(raw) : null
  } catch { throw new Error(INVALID) }
  const validAttempt = attempt && typeof attempt.state === 'string' && attempt.state.length >= 32 && typeof attempt.nonce === 'string' && attempt.nonce.length >= 32 && ['farmer', 'citizen'].includes(attempt.role) && Number.isFinite(attempt.created) && Number.isFinite(now) && now >= attempt.created && now - attempt.created <= MAX_AGE_MS
  if (!validAttempt || parameters.getAll('state').length !== 1 || parameters.get('state') !== attempt.state) throw new Error(INVALID)
  if (parameters.has('error')) throw new Error('Google sign-in was cancelled or could not be completed. Please try again.')
  const credential = parameters.get('id_token')
  if (parameters.getAll('id_token').length !== 1 || !credential || credential.length > 10000) throw new Error(INVALID)
  try {
    const parts = credential.split('.')
    if (parts.length !== 3 || parts.some(part => !part)) throw new Error(INVALID)
    const encoded = parts[1].replace(/-/g, '+').replace(/_/g, '/')
    const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0))
    const claims = JSON.parse(new TextDecoder().decode(bytes))
    if (claims.nonce !== attempt.nonce) throw new Error(INVALID)
  } catch { throw new Error(INVALID) }
  // This only binds the browser round trip. The backend must verify the ID token.
  return { credential, role: attempt.role }
}
