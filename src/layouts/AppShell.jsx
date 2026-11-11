import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
export default function AppShell() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const links = [['/', 'Overview'], ['/yield-prediction', 'Predict yield'], ['/history', 'Prediction history'], ['/weather', 'Weather outlook'], ['/settings', 'My account']]
  if (user.role === 'admin') links.push(['/admin', 'Admin panel'])
  return <div className="app-layout">
    <aside className={`sidebar ${open ? 'is-open' : ''}`}>
      <NavLink className="brand" to="/" onClick={() => setOpen(false)}><span className="brand-mark" aria-hidden="true">a</span><span>AgriVision<span className="brand-caption">Agriculture, informed.</span></span></NavLink>
      <div className="nav-label">YOUR WORKSPACE</div>
      <nav aria-label="Main navigation">{links.map(([to, label]) => <NavLink end={to === '/'} key={to} to={to} onClick={() => setOpen(false)}>{label}</NavLink>)}</nav>
      <div className="sidebar-bottom"><span className="avatar">{user.name?.slice(0, 1).toUpperCase() || 'A'}</span><div><strong>{user.name}</strong><span className="muted capitalize">{user.role}</span></div><button className="text-button" onClick={logout}>Log out</button></div>
    </aside>
    {open && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <div className="workspace"><header className="topbar"><button className="secondary mobile-menu" onClick={() => setOpen(!open)} aria-expanded={open}>Menu</button><span>Crop yield intelligence</span><span className="role-pill capitalize">{user.role} workspace</span></header><main><Outlet /></main><footer>AgriVision AI · Predictions support planning; field conditions can change outcomes.</footer></div>
  </div>
}
