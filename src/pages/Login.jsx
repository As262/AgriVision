import { useEffect, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import GoogleSignInButton from '../components/GoogleSignInButton.jsx'
import { createGoogleRedirect, consumeGoogleRedirect } from '../lib/googleRedirect.js'
export default function Login() {
  const { user, authenticate, loading } = useAuth()
  const [register, setRegister] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'farmer' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const redirectChecked = useRef(false)
  useEffect(() => {
    if (redirectChecked.current) return
    redirectChecked.current = true
    const hash = window.location.hash
    if (!new URLSearchParams(hash.slice(1)).has('id_token') && !new URLSearchParams(hash.slice(1)).has('error')) return
    // Remove the credential from browser history before doing any network work.
    window.history.replaceState(null, '', window.location.pathname + window.location.search)
    try {
      const result = consumeGoogleRedirect(hash)
      if (!result) return
      setBusy(true); setError('')
      authenticate('/auth/google', result).catch(e => setError(e.message)).finally(() => setBusy(false))
    } catch (e) { setError(e.message) }
  }, [authenticate])
  function fullPageGoogle() {
    setError('')
    try { window.location.assign(createGoogleRedirect(clientId, form.role)) }
    catch { setError('Full-page sign-in needs browser session storage. Allow storage for this site, or use the Google button below.') }
  }
  async function googleSignIn(credential) {
    setBusy(true); setError('')
    try { await authenticate('/auth/google', { credential, role: form.role }) } finally { setBusy(false) }
  }
  if (!loading && user) return <Navigate to={user.role === 'admin' ? '/admin' : '/'} replace />
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('')
    try { await authenticate(register ? '/auth/register' : '/auth/login', register ? form : { email: form.email, password: form.password }) } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  function update(e) { setForm({ ...form, [e.target.name]: e.target.value }) }
  return <div className="login-layout"><section className="login-story"><div className="brand light"><span className="brand-mark">a</span>AgriVision</div><div><span className="eyebrow">GROW WITH GREATER CLARITY</span><h1>Better inputs.<br />Informed harvests.</h1><p>Turn crop, soil and climate information into practical yield estimates. Keep your planning in one simple workspace.</p><div className="story-line" /><span className="muted-light">Built for farmers and curious citizens.</span></div><span className="muted-light">Agriculture, informed.</span></section><section className="login-form-wrap"><div className="login-theme"><ThemeToggle /></div><div className="login-form"><span className="eyebrow">WELCOME TO AGRIVISION</span><h2>{register ? 'Create your account' : 'Good to see you again'}</h2><p className="muted">{register ? 'Choose your workspace and start planning.' : 'Log in to continue to your workspace.'}</p><form onSubmit={submit}>
    {register && <label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={80} value={form.name} onChange={update} /></label>}
    <label>Email address<input name="email" type="email" autoComplete="email" required value={form.email} onChange={update} /></label>
    <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required minLength={register ? 8 : 1} maxLength={128} value={form.password} onChange={update} /></label>
    <label>{register ? 'I am joining as a' : 'For a new Google account, join as a'}<select name="role" value={form.role} onChange={update}><option value="farmer">Farmer</option><option value="citizen">Citizen</option></select></label>
    {error && <div role="alert" className="notice error">{error}</div>}
    <button className="primary full" disabled={busy || loading}>{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
  </form><div className="login-divider">or</div>{clientId ? <><button type="button" className="secondary full" disabled={busy || loading} onClick={fullPageGoogle}>Continue with Google (full page)</button><p className="muted small">Leave this page to sign in, then return automatically. No popup required.</p><GoogleSignInButton onCredential={googleSignIn} disabled={busy || loading} /></> : <p className="muted small">Google sign-in will be available once the deployment is configured.</p>}<p className="login-switch">{register ? 'Already have an account?' : 'New to AgriVision?'} <button className="text-button" onClick={() => { setRegister(!register); setError('') }}>{register ? 'Log in' : 'Create account'}</button></p><p className="muted small">Administrators use the same secure login. Admin access is assigned by the service owner.</p></div></section></div>
}

