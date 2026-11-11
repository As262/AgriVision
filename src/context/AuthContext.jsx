import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, post, setToken } from '../lib/api.js'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const token = sessionStorage.getItem('agrivision-token')
    if (!token) { setLoading(false); return }
    setToken(token)
    api('/auth/me').then(setUser).catch(() => { sessionStorage.removeItem('agrivision-token'); setToken(null) }).finally(() => setLoading(false))
  }, [])
  const authenticate = useCallback(async (path, payload) => {
    const result = await post(path, payload)
    setToken(result.access_token)
    sessionStorage.setItem('agrivision-token', result.access_token)
    setUser(result.user || await api('/auth/me'))
  }, [])
  function logout() { setUser(null); setToken(null); sessionStorage.removeItem('agrivision-token') }
  return <AuthContext.Provider value={{ user, setUser, loading, authenticate, logout }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
