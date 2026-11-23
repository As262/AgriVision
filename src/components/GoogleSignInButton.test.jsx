import React from 'react'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import GoogleSignInButton from './GoogleSignInButton.jsx'

let sdk
beforeEach(() => {
  vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client.apps.googleusercontent.com')
  sdk = { initialize: vi.fn(), renderButton: vi.fn() }
  window.google = { accounts: { id: sdk } }
  document.getElementById('google-identity')?.remove()
})
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); delete window.google; document.getElementById('google-identity')?.remove() })
async function ready(callback = vi.fn()) {
  const view = render(<GoogleSignInButton onCredential={callback} />)
  await waitFor(() => expect(sdk.renderButton).toHaveBeenCalled())
  return view
}
describe('Google sign-in SDK integration', () => {
  it('enables the official FedCM button with no automatic account selection', async () => {
    await ready()
    expect(sdk.initialize).toHaveBeenCalledWith(expect.objectContaining({ client_id: 'test-client.apps.googleusercontent.com', ux_mode: 'popup', use_fedcm_for_button: true, auto_select: false, button_auto_select: false }))
    expect(sdk.renderButton.mock.calls[0][1].click_listener).toBeTypeOf('function')
    expect(screen.queryByRole('button', { name: /Use (popup|browser) sign-in/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Retry Google sign-in' })).not.toBeInTheDocument()
  })
  it('uses the newest credential callback without resetting GIS on parent rerenders', async () => {
    const first = vi.fn(), latest = vi.fn().mockResolvedValue(undefined)
    const view = await ready(first)
    view.rerender(<GoogleSignInButton onCredential={latest} />)
    await act(async () => sdk.initialize.mock.calls[0][0].callback({ credential: 'google-id-token' }))
    expect(latest).toHaveBeenCalledWith('google-id-token')
    expect(first).not.toHaveBeenCalled()
    expect(sdk.initialize).toHaveBeenCalledTimes(1)
  })
  it('validates credentials and shows callback failures without exposing tokens', async () => {
    const callback = vi.fn().mockRejectedValue(new Error('Backend is starting. Please retry.'))
    await ready(callback)
    await act(async () => sdk.initialize.mock.calls[0][0].callback({}))
    expect(screen.getByRole('alert')).toHaveTextContent('Google did not return a sign-in credential')
    expect(callback).not.toHaveBeenCalled()
    await act(async () => sdk.initialize.mock.calls[0][0].callback({ credential: 'private-id-token' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Backend is starting. Please retry.')
    expect(screen.queryByText('private-id-token')).not.toBeInTheDocument()
  })
  it('prevents duplicate credentials and disables fallback during token exchange', async () => {
    let finish
    const callback = vi.fn(() => new Promise(resolve => { finish = resolve }))
    await ready(callback)
    act(() => { void sdk.initialize.mock.calls[0][0].callback({ credential: 'first' }) })
    await act(async () => sdk.initialize.mock.calls[0][0].callback({ credential: 'duplicate' }))
    expect(callback).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('button', { name: 'Use popup sign-in' })).not.toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Completing Google sign-in')
    await act(async () => finish())
    expect(screen.queryByRole('button', { name: 'Use popup sign-in' })).not.toBeInTheDocument()
  })
  it('switches to the official popup fallback and ignores stale callbacks', async () => {
    const callback = vi.fn()
    await ready(callback)
    const oldCallback = sdk.initialize.mock.calls[0][0].callback
    await act(async () => oldCallback({}))
    fireEvent.click(screen.getByRole('button', { name: 'Use popup sign-in' }))
    await waitFor(() => expect(sdk.initialize).toHaveBeenCalledTimes(2))
    expect(sdk.initialize.mock.calls[1][0]).toMatchObject({ use_fedcm_for_button: false, ux_mode: 'popup' })
    await act(async () => oldCallback({ credential: 'old-window-token' }))
    expect(callback).not.toHaveBeenCalled()
    expect(screen.queryByRole('button', { name: 'Use browser sign-in' })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
  it('shows progress on the official button click and bounded waiting help', async () => {
    await ready()
    vi.useFakeTimers()
    act(() => sdk.renderButton.mock.calls[0][1].click_listener())
    expect(screen.getByRole('status')).toHaveTextContent('Waiting for Google')
    act(() => vi.advanceTimersByTime(20000))
    expect(screen.getByRole('alert')).toHaveTextContent('Google has not returned a response yet')
    expect(screen.getByRole('button', { name: 'Retry Google sign-in' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Use popup sign-in' })).toBeEnabled()
  })
  it('cleans the response waiting timer on unmount', async () => {
    const view = await ready()
    vi.useFakeTimers()
    act(() => sdk.renderButton.mock.calls[0][1].click_listener())
    expect(vi.getTimerCount()).toBe(1)
    view.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
  it('reloads a failed script on retry and initializes after load', async () => {
    delete window.google
    render(<GoogleSignInButton onCredential={vi.fn()} />)
    const script = document.getElementById('google-identity')
    expect(script).toHaveAttribute('src', 'https://accounts.google.com/gsi/client')
    await act(async () => fireEvent.error(script))
    expect(screen.getByRole('alert')).toHaveTextContent('Google sign-in could not load')
    expect(document.getElementById('google-identity')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Retry Google sign-in' }))
    const replacement = document.getElementById('google-identity')
    expect(replacement).not.toBe(script)
    window.google = { accounts: { id: sdk } }
    await act(async () => fireEvent.load(replacement))
    expect(sdk.renderButton).toHaveBeenCalledTimes(1)
  })
  it('bounds a script that never loads to fifteen seconds', async () => {
    delete window.google; vi.useFakeTimers()
    render(<GoogleSignInButton onCredential={vi.fn()} />)
    await act(async () => vi.advanceTimersByTime(15000))
    expect(screen.getByRole('alert')).toHaveTextContent('Google sign-in could not load')
    expect(document.getElementById('google-identity')).toBeNull()
  })
  it('respects parent disabled state without reinitializing', async () => {
    const callback = vi.fn(), view = await ready(callback)
    view.rerender(<GoogleSignInButton onCredential={callback} disabled />)
    await act(async () => sdk.initialize.mock.calls[0][0].callback({ credential: 'ignored' }))
    expect(callback).not.toHaveBeenCalled()
    expect(sdk.initialize).toHaveBeenCalledTimes(1)
  })
  it('cleans an unfinished SDK load when the final consumer unmounts', async () => {
    delete window.google; vi.useFakeTimers()
    const view = render(<GoogleSignInButton onCredential={vi.fn()} />)
    expect(vi.getTimerCount()).toBe(1)
    await act(async () => view.unmount())
    expect(vi.getTimerCount()).toBe(0)
    expect(document.getElementById('google-identity')).toBeNull()
  })
})
