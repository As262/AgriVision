import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'

const prediction = { id: '1234567890abcdef12345678', inputs: { crop: 'Rice', state: 'Punjab', season: 'Kharif', year: 2026 }, yield_tpha: 3.2, created_at: '2026-11-13T10:00:00Z' }
const plan = { id: 'plan1', prediction_id: prediction.id, goal: '', advice: { summary: 'Prioritize field checks before changing inputs.', actions: [{ title: 'Check soil measurements', reason: 'Source nutrient units are not confirmed.', steps: ['Take a representative sample to a local soil lab.'], priority: 'high' }], cautions: ['Confirm units with your local adviser.'] }, created_at: '2026-11-13T10:05:00Z', cached: false, model: 'openai/gpt-oss-20b' }
let saved, empty, failed, calls, persisted
beforeEach(() => {
  saved = false; empty = false; failed = false; calls = []; persisted = plan
  sessionStorage.setItem('agrivision-token', 'test-token')
  global.fetch = vi.fn(async (url, options = {}) => {
    const path = new URL(url).pathname
    calls.push({ path, url, ...options })
    let data
    if (path.endsWith('/auth/me')) data = { id: 'u1', name: 'Test Farmer', role: 'farmer' }
    else if (path.endsWith(`/predictions/${prediction.id}`)) data = prediction
    else if (path.endsWith('/predictions')) data = { items: empty ? [] : [prediction], total: empty ? 0 : 1 }
    else if (options.method === 'POST') {
      if (failed) return { ok: false, status: 429, json: async () => ({ detail: 'Your daily AI planning budget is used. Saved plans are still available.' }) }
      saved = true; persisted = { ...plan, goal: JSON.parse(options.body).goal }; data = persisted
    } else data = { items: saved ? [persisted] : [], total: saved ? 1 : 0 }
    return { ok: true, json: async () => data }
  })
})
function mount(path = '/recommendations') { return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>) }

describe('farmer recommendation workspace', () => {
  it('submits only a saved prediction ID and goal and renders a saved plan', async () => {
    const interaction = userEvent.setup()
    mount(`/recommendations?prediction=${prediction.id}`)
    const submit = await screen.findByRole('button', { name: 'Get recommendations' })
    await waitFor(() => expect(submit).toBeEnabled())
    await interaction.type(screen.getByLabelText(/What would you like to improve/), 'Improve water use')
    await interaction.click(submit)
    expect(await screen.findByRole('heading', { name: 'Check soil measurements' })).toBeInTheDocument()
    expect(screen.getByText('Confirm units with your local adviser.')).toBeInTheDocument()
    const call = calls.find(item => item.method === 'POST')
    expect(JSON.parse(call.body)).toEqual({ prediction_id: prediction.id, goal: 'Improve water use' })
    expect(screen.getByText(/Your field inputs and focus are sent to Groq/)).toBeInTheDocument()
  })
  it('loads previous recommendations without spending another generation', async () => {
    saved = true
    mount()
    expect(await screen.findByRole('heading', { name: 'Check soil measurements' })).toBeInTheDocument()
    expect(calls.some(item => item.method === 'POST')).toBe(false)
    expect(screen.getByRole('button', { name: /General yield planning/ })).toBeInTheDocument()
  })
  it('provides a prediction action when no field records exist', async () => {
    empty = true; mount()
    expect(await screen.findByRole('heading', { name: 'Start with a yield prediction.' })).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Predict yield' })).toHaveAttribute('href', '/yield-prediction')
    expect(screen.queryByRole('button', { name: 'Get recommendations' })).not.toBeInTheDocument()
  })
  it('keeps saved advice visible after a quota error and allows trying again', async () => {
    saved = true; failed = true
    const interaction = userEvent.setup(); mount()
    const submit = await screen.findByRole('button', { name: 'Get recommendations' })
    await waitFor(() => expect(submit).toBeEnabled())
    await interaction.click(submit)
    expect(await screen.findByRole('alert')).toHaveTextContent('daily AI planning budget')
    expect(screen.getByRole('heading', { name: 'Check soil measurements' })).toBeInTheDocument()
    expect(submit).toBeEnabled()
    failed = false; await interaction.click(submit)
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument())
  })
  it('does not generate automatically and caps optional goals to 500 characters', async () => {
    mount()
    const goal = await screen.findByLabelText(/What would you like to improve/)
    expect(goal).toHaveAttribute('maxlength', '500')
    expect(calls.some(item => item.method === 'POST')).toBe(false)
  })
})

describe('workspace themes', () => {
  it('toggles the whole workspace and persists the selected theme after remount', async () => {
    const interaction = userEvent.setup(); const view = mount()
    const toggle = await screen.findByRole('switch', { name: 'Dark mode' })
    expect(toggle).toHaveAttribute('aria-checked', 'false')
    await interaction.click(toggle)
    expect(toggle).toHaveAttribute('aria-checked', 'true')
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(localStorage.getItem('agrivision-theme')).toBe('dark')
    view.unmount(); mount()
    expect(await screen.findByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true')
  })
  it('also offers dark mode on login and follows theme changes in another tab', async () => {
    sessionStorage.clear(); mount('/login')
    const toggle = await screen.findByRole('switch', { name: 'Dark mode' })
    fireEvent(window, new StorageEvent('storage', { key: 'agrivision-theme', newValue: 'dark' }))
    await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'true'))
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })
  it('uses the system dark preference when no choice is saved', async () => {
    const original = window.matchMedia
    window.matchMedia = vi.fn(() => ({ matches: true }))
    mount()
    expect(await screen.findByRole('switch', { name: 'Dark mode' })).toHaveAttribute('aria-checked', 'true')
    window.matchMedia = original
  })
})
