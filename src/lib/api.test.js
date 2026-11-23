import { afterEach, expect, it, vi } from 'vitest'
import { api, post, setToken } from './api.js'

afterEach(() => { setToken(null); vi.unstubAllGlobals() })

it('lets the browser set the multipart boundary while retaining authentication', async () => {
  const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ id: 'image-report' }) }))
  vi.stubGlobal('fetch', fetch)
  setToken('test-session')
  const body = new FormData()
  body.append('file', new File(['image'], 'leaf.png', { type: 'image/png' }))
  expect(await api('/disease/predictions', { method: 'POST', body })).toEqual({ id: 'image-report' })
  const options = fetch.mock.calls[0][1]
  expect(options.body).toBe(body)
  expect(options.headers.Authorization).toBe('Bearer test-session')
  expect(options.headers).not.toHaveProperty('Content-Type')
})

it('preserves JSON requests used by yield, login and recommendations', async () => {
  const fetch = vi.fn(async () => ({ ok: true, json: async () => ({ id: 'yield' }) }))
  vi.stubGlobal('fetch', fetch)
  await post('/predictions', { crop: 'Rice' })
  expect(fetch.mock.calls[0][1].headers['Content-Type']).toBe('application/json')
  expect(fetch.mock.calls[0][1].body).toBe(JSON.stringify({ crop: 'Rice' }))
})
