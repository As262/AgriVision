import { useState } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
export default function Settings() {
  const { user, setUser } = useAuth()
  const [name, setName] = useState(user.name)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  async function submit(e) { e.preventDefault(); setBusy(true); setError(''); setSaved(false); try { const updated = await api('/auth/me', { method: 'PATCH', body: JSON.stringify({ name }) }); setUser(updated); setSaved(true) } catch(e) { setError(e.message) } finally { setBusy(false) } }
  return <><div className="page-heading"><div><span className="eyebrow">PROFILE</span><h1>My account</h1><p className="muted">Keep your profile up to date.</p></div></div><section className="card narrow"><h2>Personal details</h2><form onSubmit={submit}><label>Full name<input required minLength={2} maxLength={80} value={name} onChange={e => { setName(e.target.value); setSaved(false) }} /></label><label>Email address<input value={user.email} disabled /></label><label>Account role<input value={user.role} disabled className="capitalize" /></label>{error && <p role="alert" className="notice error">{error}</p>}{saved && <p role="status" className="notice success">Profile saved.</p>}<button className="primary" disabled={busy}>{busy ? 'Savingâ€¦' : 'Save changes'}</button></form></section></>
}
