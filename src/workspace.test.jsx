import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from './App.jsx'
import ProfitCalculator from './components/ProfitCalculator.jsx'
import metadata from '../backend/models/metadata.json'

const user = { id: '1', name: 'Test Farmer', email: 'farmer@example.com', role: 'farmer' }
let calls, role, failPrediction, total
beforeEach(() => {
  calls = []; role = 'farmer'; failPrediction = false; total = 0
  global.fetch = vi.fn(async (url, options = {}) => {
    const path = new URL(url).pathname
    calls.push({ path, url, ...options })
    const data = path.endsWith('/auth/me') ? { ...user, role, ...(options.method === 'PATCH' ? JSON.parse(options.body) : {}) }
      : path.endsWith('/auth/login') || path.endsWith('/auth/register') ? { access_token: 'token', user: { ...user, role } }
      : path.endsWith('/model') ? metadata
      : path.endsWith('/admin/overview') ? { users_count: 2, predictions_count: 1, roles: { farmer: 1, admin: 1 }, recent_predictions: [], model: metadata }
      : path.endsWith('/admin/users') ? { items: [user], total: total || 1 }
      : path.endsWith('/weather') ? { current: { temperature_2m: 25, relative_humidity_2m: 70, wind_speed_10m: 12 }, days: [{ date: '2026-11-12', temperature_2m_min: 20, temperature_2m_max: 29, precipitation_sum: 5, wind_speed_10m_max: 16 }], source: 'Open-Meteo', alerts: [] }
      : options.method === 'POST' ? (failPrediction ? { detail: 'Service unavailable' } : { id: 'p1', inputs: JSON.parse(options.body), yield_tpha: 3.125 })
      : { items: [], total }
    return { ok: !(failPrediction && options.method === 'POST' && path.endsWith('/predictions')), status: 503, json: async () => data }
  })
})
function mount(path = '/', loggedIn = true) {
  if (loggedIn) sessionStorage.setItem('agrivision-token', 'test')
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)
}
describe('connected workspace', () => {
  it('guards private pages and logs in with entered credentials', async () => {
    const interaction = userEvent.setup(); mount('/history', false)
    await screen.findByRole('heading', { name: 'Good to see you again' })
    await interaction.type(screen.getByLabelText('Email address'), user.email)
    await interaction.type(screen.getByLabelText('Password'), 'password123')
    await interaction.click(screen.getByRole('button', { name: 'Log in' }))
    await screen.findByRole('heading', { name: 'Welcome, Test.' })
    expect(JSON.parse(calls.find(call => call.path.endsWith('/auth/login')).body)).toEqual({ email: user.email, password: 'password123' })
  })
  it('registers citizen accounts without offering admin escalation', async () => {
    const interaction = userEvent.setup(); mount('/login', false)
    await interaction.click(screen.getByRole('button', { name: 'Create account' }))
    await interaction.type(screen.getByLabelText('Full name'), 'Test Citizen')
    await interaction.type(screen.getByLabelText('Email address'), 'citizen@example.com')
    await interaction.type(screen.getByLabelText('Password'), 'password123')
    await interaction.selectOptions(screen.getByLabelText('I am joining as a'), 'citizen')
    expect(screen.queryByRole('option', { name: /admin/i })).not.toBeInTheDocument()
    await interaction.click(screen.getByRole('button', { name: 'Create account' }))
    await waitFor(() => expect(calls.some(call => call.path.endsWith('/auth/register'))).toBe(true))
    expect(JSON.parse(calls.find(call => call.path.endsWith('/auth/register')).body).role).toBe('citizen')
  })
  it('shows actual empty history', async () => { mount('/history'); expect(await screen.findByText('You haven’t saved any predictions yet.')).toBeInTheDocument() })
  it('prevents a farmer from viewing the admin route', async () => { mount('/admin'); await screen.findByRole('heading', { name: 'Welcome, Test.' }); expect(calls.some(call => call.path.includes('/admin/'))).toBe(false) })
  it('loads the admin overview and registered users', async () => { role = 'admin'; mount('/admin'); await screen.findByRole('heading', { name: 'Platform overview' }); expect(await screen.findByText(user.email)).toBeInTheDocument(); expect(screen.getByRole('heading', { name: 'Registered users' })).toBeInTheDocument() })
  it('paginates all admin users and predictions independently', async () => {
    role = 'admin'; total = 45
    const interaction = userEvent.setup(); mount('/admin')
    const users = await screen.findByRole('region', { name: 'All platform users' })
    await waitFor(() => expect(within(users).getByRole('button', { name: 'Next' })).toBeEnabled())
    await interaction.click(within(users).getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(calls.some(call => call.url.endsWith('/admin/users?limit=20&skip=20'))).toBe(true))
    const predictions = screen.getByRole('region', { name: 'All platform predictions' })
    await interaction.click(within(predictions).getByRole('button', { name: 'Next' }))
    await waitFor(() => expect(calls.some(call => call.url.endsWith('/admin/predictions?limit=20&skip=20'))).toBe(true))
    await interaction.click(within(users).getByRole('button', { name: 'Previous' }))
    await waitFor(() => expect(within(users).getByRole('button', { name: 'Previous' })).toBeDisabled())
  })
  it('logs out and clears the session', async () => { const interaction = userEvent.setup(); mount('/'); await interaction.click(await screen.findByRole('button', { name: 'Log out' })); await screen.findByRole('heading', { name: 'Good to see you again' }); expect(sessionStorage.getItem('agrivision-token')).toBeNull() })
  it('allows retrying after a network error', async () => {
    const interaction = userEvent.setup(); global.fetch.mockImplementationOnce(async () => { throw new Error('Server unavailable') }); mount('/login', false)
    await interaction.type(screen.getByLabelText('Email address'), user.email); await interaction.type(screen.getByLabelText('Password'), 'password123'); await interaction.click(screen.getByRole('button', { name: 'Log in' })); expect(await screen.findByRole('alert')).toHaveTextContent('Server unavailable'); await interaction.click(screen.getByRole('button', { name: 'Log in' })); expect(await screen.findByRole('heading', { name: 'Welcome, Test.' })).toBeInTheDocument()
  })
  it('reports a Google script failure while preserving email login', async () => {
    vi.stubEnv('VITE_GOOGLE_CLIENT_ID', 'test-client-id'); mount('/login', false)
    fireEvent.error(document.getElementById('google-identity'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Google sign-in could not load')
    expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled()
    vi.unstubAllEnvs()
  })
  it('saves the profile to the API', async () => {
    const interaction = userEvent.setup(); mount('/settings'); const input = await screen.findByLabelText('Full name'); await interaction.clear(input); await interaction.type(input, 'Updated Farmer'); await interaction.click(screen.getByRole('button', { name: 'Save changes' })); expect(await screen.findByText('Profile saved.')).toBeInTheDocument(); expect(JSON.parse(calls.find(call => call.method === 'PATCH').body)).toEqual({ name: 'Updated Farmer' })
  })
  it('renders all trained features and submits numeric model inputs', async () => {
    const interaction = userEvent.setup(); mount('/yield-prediction'); await screen.findByLabelText('Crop')
    const values = { crop: 'Rice', state: 'Maharashtra', season: 'Kharif', year: 2026, N: 100, P: 40, K: 40, pH: 6.5, avg_temp_c: 27, total_rainfall_mm: 1100, avg_humidity_percent: 70 }
    for (const feature of metadata.features) {
      const input = document.getElementById(`field-${feature.name}`)
      expect(input).toBeInTheDocument()
      if (feature.type === 'select') await interaction.selectOptions(input, String(values[feature.name]))
      else await interaction.type(input, String(values[feature.name]))
    }
    await interaction.click(screen.getByRole('button', { name: 'Predict and save yield' }))
    expect(await screen.findByText('Prediction saved')).toBeInTheDocument()
    expect(JSON.parse(calls.find(call => call.path.endsWith('/predictions') && call.method === 'POST').body)).toEqual(values)
    await interaction.click(screen.getByRole('button', { name: 'Clear form' })); expect(screen.getByLabelText('Crop')).toHaveValue(''); expect(screen.queryByText('Prediction saved')).not.toBeInTheDocument()
  })
  it('looks up weather using the selected coordinates', async () => {
    const interaction = userEvent.setup(); mount('/weather'); await interaction.type(await screen.findByLabelText('Latitude'), '18.52'); await interaction.type(screen.getByLabelText('Longitude'), '73.85'); await interaction.click(screen.getByRole('button', { name: 'Get weather outlook' })); expect(await screen.findByText('25 °C')).toBeInTheDocument(); expect(screen.getByText('2026-11-12')).toBeInTheDocument()
  })
  it('calculates scenario production, revenue and profit', async () => {
    const interaction = userEvent.setup(); render(<ProfitCalculator yieldTpha={3} />)
    await interaction.type(screen.getByLabelText('Area (hectares)'), '2'); await interaction.type(screen.getByLabelText('Sale price (₹ / tonne)'), '1000'); await interaction.type(screen.getByLabelText('Total costs (₹)'), '2000')
    expect(screen.getByText('6 tonnes')).toBeInTheDocument(); expect(screen.getByText('₹6,000')).toBeInTheDocument(); expect(screen.getByText('₹4,000')).toBeInTheDocument()
  })
})

