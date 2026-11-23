import React from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import metadata from '../backend/models/metadata.json'

let configuration, requests
beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client')
  requests = []
  window.google = { accounts: { id: {
    initialize: vi.fn(config => { configuration = config }),
    renderButton: vi.fn(), disableAutoSelect: vi.fn(),
  } } }
  global.fetch = vi.fn(async (url, options = {}) => {
    const path = new URL(url).pathname
    requests.push({ path, ...options })
    const data = path === '/api/auth/google' ? { access_token: 'verified-test-session', user: { id: 'a', name: 'Admin', email: 'admin@example.com', role: 'admin' } }
      : path === '/api/admin/overview' ? { users_count: 2, predictions_count: 2, disease_predictions_count: 0, roles: { admin: 1, farmer: 1 }, model: metadata }
      : { items: [], total: 0 }
    return { ok: true, json: async () => data }
  })
})
afterEach(() => { window.history.replaceState(null, '', '/'); delete window.google; vi.unstubAllEnvs(); vi.restoreAllMocks() })
function mount() { render(<MemoryRouter initialEntries={['/login']}><App /></MemoryRouter>) }

it('shows normal Google sign-in without extra popup or full-page controls', async () => {
  mount()
  await waitFor(() => expect(window.google.accounts.id.renderButton).toHaveBeenCalled())
  expect(window.google.accounts.id.initialize).toHaveBeenCalledWith(expect.objectContaining({ use_fedcm_for_button: true }))
  expect(screen.queryByRole('button', { name: /full page|Use popup sign-in|Use browser sign-in/i })).not.toBeInTheDocument()
  expect(screen.queryByText(/Leave this page to sign in/)).not.toBeInTheDocument()
})

it('consumes a full-page Google return once under StrictMode, scrubs the fragment and opens admin', async () => {
  const state = 's'.repeat(64), nonce = 'n'.repeat(64)
  const credential = 'header.' + btoa(JSON.stringify({ nonce })) + '.signature'
  sessionStorage.setItem('agrivision-google-redirect', JSON.stringify({ state, nonce, role: 'farmer', created: Date.now() }))
  window.history.replaceState(null, '', '/login#' + new URLSearchParams({ id_token: credential, state }))
  render(<React.StrictMode><MemoryRouter initialEntries={['/login']}><App /></MemoryRouter></React.StrictMode>)
  await screen.findByRole('heading', { name: 'Platform overview' })
  expect(window.location.hash).toBe('')
  expect(requests.filter(r => r.path === '/api/auth/google')).toHaveLength(1)
  expect(sessionStorage.getItem('agrivision-google-redirect')).toBeNull()
})

it('Google credential callback posts the current join role and opens the server-authorized admin panel', async () => {
  mount()
  await waitFor(() => expect(window.google.accounts.id.initialize).toHaveBeenCalled())
  fireEvent.change(screen.getByLabelText('For a new Google account, join as a'), { target: { value: 'citizen' } })
  await act(async () => configuration.callback({ credential: 'test-only-google-token' }))
  await screen.findByRole('heading', { name: 'Platform overview' })
  expect(JSON.parse(requests.find(r => r.path === '/api/auth/google').body)).toEqual({ credential: 'test-only-google-token', role: 'citizen' })
  expect(requests.filter(r => r.path.startsWith('/api/admin/'))).toHaveLength(4)
  expect(requests.find(r => r.path === '/api/admin/users').headers.Authorization).toBe('Bearer verified-test-session')
})

it('still opens the admin panel after successful Google verification when storage is blocked', async () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
  mount()
  await waitFor(() => expect(window.google.accounts.id.initialize).toHaveBeenCalled())
  await act(async () => configuration.callback({ credential: 'test-only-google-token' }))
  await screen.findByRole('heading', { name: 'Platform overview' })
})

it('shows a Google verification failure instead of leaving sign-in busy or navigating', async () => {
  fetch.mockResolvedValue({ ok: false, status: 401, json: async () => ({ detail: 'Google credential is invalid or expired.' }) })
  mount()
  await waitFor(() => expect(window.google.accounts.id.initialize).toHaveBeenCalled())
  await act(async () => configuration.callback({ credential: 'invalid-test-token' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Google credential is invalid or expired.')
  expect(screen.getByRole('button', { name: 'Log in', exact: true })).toBeEnabled()
  expect(screen.queryByRole('heading', { name: 'Platform overview' })).not.toBeInTheDocument()
})
