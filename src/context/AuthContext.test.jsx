import React from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from './AuthContext.jsx'

const admin = { id: 'admin-test', name: 'Admin', role: 'admin' }
const response = data => ({ ok: true, json: async () => data })
function deferred() { let resolve, reject; const promise = new Promise((yes, no) => { resolve = yes; reject = no }); return { promise, resolve, reject } }
function Probe() {
  const { user, loading, authenticate, logout } = useAuth()
  const [error, setError] = React.useState('')
  return <><span data-testid="session">{loading ? 'loading' : user?.role || 'anonymous'}</span>
    <button onClick={() => authenticate('/auth/google', { credential: 'test-only', role: 'farmer' }).catch(e => setError(e.message))}>Google callback</button>
    <button onClick={logout}>Logout</button><p role="alert">{error}</p></>
}
beforeEach(() => { sessionStorage.clear(); global.fetch = vi.fn(async () => response({ access_token: 'new-session', user: admin })) })
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers() })
describe('authentication session transitions', () => {
  it('completes login even when session storage cannot be read or written', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked') })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked') })
    render(<AuthProvider><Probe /></AuthProvider>)
    expect(screen.getByTestId('session')).toHaveTextContent('anonymous')
    fireEvent.click(screen.getByText('Google callback'))
    await waitFor(() => expect(screen.getByTestId('session')).toHaveTextContent('admin'))
  })
  it.each(['resolve', 'reject'])('ignores an older bootstrap that later %ss after Google login', async outcome => {
    sessionStorage.setItem('agrivision-token', 'old-session')
    const old = deferred()
    fetch.mockImplementation(url => url.endsWith('/auth/me') ? old.promise : Promise.resolve(response({ access_token: 'new-session', user: admin })))
    render(<AuthProvider><Probe /></AuthProvider>)
    fireEvent.click(screen.getByText('Google callback'))
    await waitFor(() => expect(screen.getByTestId('session')).toHaveTextContent('admin'))
    await act(async () => { if (outcome === 'resolve') old.resolve(response({ id: 'old', role: 'farmer' })); else old.reject(new Error('expired')) })
    expect(screen.getByTestId('session')).toHaveTextContent('admin')
    expect(sessionStorage.getItem('agrivision-token')).toBe('new-session')
  })
  it('does not resurrect a session after logout while sign-in is pending', async () => {
    const pending = deferred(); fetch.mockReturnValue(pending.promise)
    render(<AuthProvider><Probe /></AuthProvider>)
    fireEvent.click(screen.getByText('Google callback')); fireEvent.click(screen.getByText('Logout'))
    await act(async () => pending.resolve(response({ access_token: 'new-session', user: admin })))
    expect(screen.getByTestId('session')).toHaveTextContent('anonymous')
    expect(sessionStorage.getItem('agrivision-token')).toBeNull()
  })
  it('times out a hung auth request and permits a subsequent successful retry', async () => {
    vi.useFakeTimers(); fetch.mockReturnValueOnce(new Promise(() => {}))
    render(<AuthProvider><Probe /></AuthProvider>)
    fireEvent.click(screen.getByText('Google callback'))
    await act(async () => vi.advanceTimersByTimeAsync(65000))
    expect(screen.getByRole('alert')).toHaveTextContent('Sign-in timed out')
    fireEvent.click(screen.getByText('Google callback'))
    await act(async () => {})
    expect(screen.getByTestId('session')).toHaveTextContent('admin')
  })
})
