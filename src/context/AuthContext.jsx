import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { api, setToken } from '../lib/api.js'
const AuthContext = createContext(null)
const SESSION_KEY = 'agrivision-token'
const AUTH_TIMEOUT = 65000
function storedToken() {
  try { return sessionStorage.getItem(SESSION_KEY) } catch { return null }
}
function saveToken(token) {
  // Storage restrictions must not prevent a valid in-memory login.
  try { if (token) sessionStorage.setItem(SESSION_KEY, token); else sessionStorage.removeItem(SESSION_KEY) } catch { /* Session lasts until this page closes. */ }
}
async function authRequest(path, options = {}, controller = new AbortController()) {
  let timer
  try {
    return await Promise.race([
      api(path, { ...options, signal: controller.signal }),
      new Promise((_, reject) => {
        timer = setTimeout(() => {
          controller.abort()
          reject(new Error('Sign-in timed out while the service was waking up. Please try again.'))
        }, AUTH_TIMEOUT)
      }),
    ])
  } finally { clearTimeout(timer) }
}
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const version = useRef(0)
  const interaction = useRef(false)
  const bootstrap = useRef(null)
  useEffect(() => {
    // A redirect callback in a child effect may start sign-in before this
    // provider's mount effect. Never supersede that sign-in with bootstrap.
    if (interaction.current) return
    const generation = ++version.current
    const controller = new AbortController()
    bootstrap.current = controller
    const token = storedToken()
    if (!token) { setLoading(false); return () => controller.abort() }
    setToken(token)
    let active = true
    const current = () => active && version.current === generation
    authRequest('/auth/me', {}, controller).then(account => {
      if (current()) setUser(account)
    }).catch(() => {
      if (current()) { saveToken(null); setToken(null); setUser(null) }
    }).finally(() => { if (current()) setLoading(false) })
    return () => { active = false; controller.abort() }
  }, [])
  const authenticate = useCallback(async (path, payload) => {
    interaction.current = true
    const generation = ++version.current
    bootstrap.current?.abort()
    try {
      const result = await authRequest(path, { method: 'POST', body: JSON.stringify(payload) })
      if (version.current !== generation) return
      if (!result.access_token) throw new Error('Sign-in did not return a session. Please try again.')
      setToken(result.access_token)
      const account = result.user || await authRequest('/auth/me')
      if (version.current !== generation) return
      saveToken(result.access_token)
      setUser(account)
    } catch (error) {
      if (version.current === generation) { saveToken(null); setToken(null); setUser(null) }
      throw error
    } finally { if (version.current === generation) setLoading(false) }
  }, [])
  function logout() {
    interaction.current = true
    version.current++
    bootstrap.current?.abort()
    saveToken(null); setToken(null); setUser(null); setLoading(false)
    try { window.google?.accounts?.id?.disableAutoSelect?.() } catch { /* Local sign-out still completes. */ }
  }
  return <AuthContext.Provider value={{ user, setUser, loading, authenticate, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
