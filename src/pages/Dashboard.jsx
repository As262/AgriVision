import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { DataState, useResource } from '../components/DataState.jsx'
import { formatDate, formatYield } from '../lib/api.js'

export function ModelSummary({ model }) {
  if (!model) return null
  const metrics = model.metrics || {}
  return <section className="card"><div className="section-heading"><h2>About the prediction model</h2><span className="role-pill">Existing trained model</span></div><p className="muted small">Rice and Wheat yield estimates from your saved field measurements.</p><div className="metric-row"><div><span className="muted small">Diagnostic R²</span><strong>{formatYield(metrics.r2)}</strong></div><div><span className="muted small">RMSE (t/ha)</span><strong>{formatYield(metrics.rmse_t_ha)}</strong></div><div><span className="muted small">MAE (t/ha)</span><strong>{formatYield(metrics.mae_t_ha)}</strong></div></div><p className="muted small">Diagnostic results, not verified held-out accuracy.</p><details><summary>How to read these metrics</summary><p className="muted small">{metrics.caveat || 'Held-out accuracy has not been verified. Metrics do not represent certainty for an individual field.'}</p><p className="muted small">{model.model_type || model.name || model.algorithm || 'Crop yield regression model'}</p></details></section>
}

export default function Dashboard() {
  const { user } = useAuth()
  const history = useResource('/predictions')
  const model = useResource('/model')
  const latest = history.data?.items?.[0]
  return <>
    <div className="page-heading"><div><span className="eyebrow">YOUR FARMING WORKSPACE</span><h1>Welcome, {user.name?.split(' ')[0]}.</h1><p className="muted">A clearer view of your next growing season.</p></div><Link className="primary" to="/yield-prediction">Make a prediction <span aria-hidden="true">↗</span></Link></div>
    <section className="hero-card"><div><span className="eyebrow">EVERY GOOD HARVEST STARTS WITH A PLAN</span><h2>Know your field.<br />Grow with more direction.</h2><p>Bring your crop, soil and climate data together. Turn a yield estimate into a practical plan for the season ahead.</p><Link className="light-button" to="/yield-prediction">Start yield prediction <span aria-hidden="true">↗</span></Link></div><div className="field-art" aria-hidden="true"><div /><div /><div /><div /><div /></div></section>
    <DataState {...history} />
    <div className="stats-grid"><div className="card"><span className="muted small">Saved predictions</span><strong className="stat">{history.data?.total ?? '—'}</strong><span className="muted small">Your season, recorded</span></div><div className="card"><span className="muted small">Latest estimated yield</span><strong className="stat">{formatYield(latest?.yield_tpha)} <small>t/ha</small></strong><span className="muted small">{latest ? `${latest.inputs?.crop || 'Crop'} · ${latest.inputs?.state || ''}` : 'Make your first prediction to begin'}</span></div><div className="card"><span className="muted small">Your workspace</span><strong className="stat capitalize">{user.role}</strong><Link className="text-link" to="/history">View prediction history →</Link></div></div>
    <section className="card disease-entry"><div><span className="eyebrow">RICE LEAF SCREENING</span><h2>A closer look at your rice leaves.</h2><p className="muted">Upload a clear leaf photo to screen for conditions covered by the trained rice classifier. Review the result with a local agricultural adviser.</p></div><Link className="secondary" to="/disease-detection">Check a rice leaf ↗</Link></section>
    <div className="dashboard-lower"><section className="card advisor-teaser"><span className="service-tag"><span className="status-dot" />YOUR FIELD ADVISOR · POWERED BY GROQ</span><h2>A prediction is a start.<br />Your next step matters.</h2><p className="muted">Get practical suggestions for soil care, water use and crop management based on your own field data.</p><Link className="text-link" to={latest ? `/recommendations?prediction=${latest.id}` : '/recommendations'}>Explore recommendations →</Link>{latest && <p className="muted small" style={{ marginTop: 12 }}>Latest prediction · {formatDate(latest.created_at)}</p>}</section><div><DataState {...model} /><ModelSummary model={model.data} /></div></div>
  </>
}
