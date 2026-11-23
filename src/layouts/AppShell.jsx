import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'

export default function AppShell() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return
    const closeOnEscape = event => { if (event.key === 'Escape') setOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [open])
  const links = [['/', 'Overview'], ['/yield-prediction', 'Predict yield'], ['/disease-detection', 'Disease detection'], ['/recommendations', 'Recommendations'], ['/history', 'Prediction history'], ['/weather', 'Weather outlook'], ['/settings', 'My account']]
  if (user.role === 'admin') links.push(['/admin', 'Admin panel'])
  const title = links.find(([to]) => to === pathname)?.[1] || 'Workspace'
  return <div className="app-layout">
    <aside id="workspace-navigation" className={`sidebar ${open ? 'is-open' : ''}`}>
      <NavLink className="brand" to="/" onClick={() => setOpen(false)}><span className="brand-mark" aria-hidden="true">a</span><span>AgriVision<span className="brand-caption">A little clarity. A better harvest.</span></span></NavLink>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation">{links.map(([to, label]) => <NavLink end={to === '/'} key={to} to={to} onClick={() => setOpen(false)}><span className="nav-dot" aria-hidden="true" />{label}</NavLink>)}</nav>
      <div className="sidebar-note"><span className="status-dot" />Rooted in your field data.</div>
      <div className="sidebar-bottom"><span className="avatar">{user.name?.slice(0, 1).toUpperCase() || 'A'}</span><div><strong>{user.name}</strong><span className="muted capitalize">{user.role}</span></div><button className="text-button" onClick={logout}>Log out</button></div>
    </aside>
    {open && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
    <div className="workspace"><header className="topbar"><div className="topbar-start"><button className="secondary mobile-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="workspace-navigation">Menu</button><span className="breadcrumb">Workspace <span aria-hidden="true">/</span> <strong>{title}</strong></span></div><div className="topbar-actions"><span className="role-pill capitalize">{user.role}</span><ThemeToggle /></div></header><main><Outlet /></main><footer><span>AgriVision AI</span><span>Better planning starts with your field.</span></footer></div>
  </div>
}
