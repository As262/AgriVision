import { beforeEach, describe, expect, it } from 'vitest'
import { consumeGoogleRedirect, createGoogleRedirect } from './googleRedirect.js'

const key = 'agrivision-google-redirect'
const now = 1800000000000
function token(nonce) {
  return `header.${btoa(JSON.stringify({ nonce, name: 'Test Farmer' })).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')}.signature`
}
function start(role = 'farmer') {
  const url = new URL(createGoogleRedirect('client.apps.googleusercontent.com', role, { origin: 'https://agri.example', now }))
  return { url, attempt: JSON.parse(sessionStorage.getItem(key)) }
}
function hash(attempt, credential = token(attempt.nonce)) {
  return `#${new URLSearchParams({ state: attempt.state, id_token: credential })}`
}
beforeEach(() => sessionStorage.clear())
describe('Google full-page ID-token round trip', () => {
  it('creates an ID-token-only URL with independent cryptographic state and nonce', () => {
    const { url, attempt } = start('citizen')
    expect(url.origin + url.pathname).toBe('https://accounts.google.com/o/oauth2/v2/auth')
    expect(Object.fromEntries(url.searchParams)).toMatchObject({ client_id: 'client.apps.googleusercontent.com', redirect_uri: 'https://agri.example/login', response_type: 'id_token', response_mode: 'fragment', scope: 'openid email profile', prompt: 'select_account' })
    expect(attempt).toMatchObject({ role: 'citizen', created: now })
    expect(attempt.state).toMatch(/^[a-f0-9]{64}$/)
    expect(attempt.nonce).toMatch(/^[a-f0-9]{64}$/)
    expect(attempt.state).not.toBe(attempt.nonce)
    expect(url.searchParams.get('state')).toBe(attempt.state)
    expect(url.searchParams.get('nonce')).toBe(attempt.nonce)
    expect(url.searchParams.get('response_type')).not.toContain('token ')
  })
  it('returns the credential and role chosen before redirect, then consumes state once', () => {
    const { attempt } = start('citizen')
    const credential = token(attempt.nonce)
    expect(consumeGoogleRedirect(hash(attempt, credential), { now: now + 1000 })).toEqual({ credential, role: 'citizen' })
    expect(sessionStorage.getItem(key)).toBeNull()
    expect(() => consumeGoogleRedirect(hash(attempt, credential), { now: now + 1001 })).toThrow(/invalid or expired/)
  })
  it('rejects a state mismatch and removes the saved attempt', () => {
    const { attempt } = start()
    expect(() => consumeGoogleRedirect(hash({ ...attempt, state: 'wrong-state' }), { now })).toThrow(/invalid or expired/)
    expect(sessionStorage.getItem(key)).toBeNull()
  })
  it('rejects attempts older than ten minutes and attempts from the future', () => {
    let { attempt } = start()
    expect(() => consumeGoogleRedirect(hash(attempt), { now: now + 600001 })).toThrow(/invalid or expired/)
    ;({ attempt } = start())
    expect(() => consumeGoogleRedirect(hash(attempt), { now: now - 1 })).toThrow(/invalid or expired/)
  })
  it('rejects a missing or mismatched token nonce', () => {
    let { attempt } = start()
    expect(() => consumeGoogleRedirect(hash(attempt, token('another-nonce')), { now })).toThrow(/invalid or expired/)
    ;({ attempt } = start())
    expect(() => consumeGoogleRedirect(hash(attempt, 'header.e30.signature'), { now })).toThrow(/invalid or expired/)
  })
  it('does not consume unrelated URL fragments', () => {
    start()
    expect(consumeGoogleRedirect('#section=profile', { now })).toBeNull()
    expect(sessionStorage.getItem(key)).not.toBeNull()
  })
  it('handles Google cancellation without exposing provider error details', () => {
    const { attempt } = start()
    const response = `#${new URLSearchParams({ state: attempt.state, error: 'access_denied', error_description: 'provider-private-details' })}`
    expect(() => consumeGoogleRedirect(response, { now })).toThrow('Google sign-in was cancelled or could not be completed. Please try again.')
    expect(sessionStorage.getItem(key)).toBeNull()
  })
  it('rejects malformed credentials and duplicate state parameters', () => {
    let { attempt } = start()
    expect(() => consumeGoogleRedirect(hash(attempt, 'not-a-jwt'), { now })).toThrow(/invalid or expired/)
    ;({ attempt } = start())
    expect(() => consumeGoogleRedirect(`${hash(attempt)}&state=${attempt.state}`, { now })).toThrow(/invalid or expired/)
  })
  it('refuses redirect escalation to admin and fails clearly if storage is unavailable', () => {
    expect(() => start('admin')).toThrow(/farmer or citizen/)
    const storage = { setItem() { throw new Error('blocked') } }
    expect(() => createGoogleRedirect('client', 'farmer', { storage, origin: 'https://agri.example', now })).toThrow(/needs session storage/)
  })
})
