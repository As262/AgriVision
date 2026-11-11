import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { DataState, useResource } from '../components/DataState.jsx'
import { formatDate, formatYield } from '../lib/api.js'
export function ModelSummary({ model }) {
  if (!model) return null
  const metrics = model.metrics || {}
  return <section className="card"><div className="section-heading"><h2>About the prediction model</h2><span className="role-pill">Existing trained model</span></div><p className="muted">{model.model_type || model.name || model.algorithm || 'Crop yield regression model'}</p><div className="metric-row"><div><span className="muted small">Diagnostic R²</span><strong>{formatYield(metrics.r2)}</strong></div><div><span className="muted small">RMSE (t/ha)</span><strong>{formatYield(metrics.rmse_t_ha)}</strong></div><div><span className="muted small">MAE (t/ha)</span><strong>{formatYield(metrics.mae_t_ha)}</strong></div></div><p className="muted small">{metrics.caveat || 'Held-out accuracy has not been verified. Metrics do not represent certainty for an individual field.'}</p></section>
}
export default function Dashboard() {
  const { user } = useAuth()
  const history = useResource('/predictions')
  const model = useResource('/model')
  const latest = history.data?.items?.[0]
  return <><div className="page-heading"><div><span className="eyebrow">YOUR FARMING WORKSPACE</span><h1>Welcome, {user.name?.split(' ')[0]}.</h1><p className="muted">A clearer view of your next growing season.</p></div><Link className="primary" to="/yield-prediction">Make a prediction <span aria-hidden="true">↗</span></Link></div><section className="hero-card"><div><span className="eyebrow">PLAN YOUR NEXT HARVEST</span><h2>From field conditions<br />to better decisions.</h2><p>Enter your crop, location, soil and weather details. Get an estimate from the trained yield model and save it for later.</p><Link className="light-button" to="/yield-prediction">Start yield prediction →</Link></div><div className="field-art" aria-hidden="true"><div /><div /><div /><div /><div /><div /></div></section><DataState {...history} /><div className="stats-grid"><div className="card"><span className="muted">Saved predictions</span><strong className="stat">{history.data?.total ?? '—'}</strong><span className="muted small">Your planning history</span></div><div className="card"><span className="muted">Latest estimated yield</span><strong className="stat">{formatYield(latest?.yield_tpha)} <small>t/ha</small></strong><span className="muted small">{latest ? `${latest.inputs?.crop || 'Crop'} · ${formatDate(latest.created_at)}` : 'Run your first prediction to begin'}</span></div><div className="card"><span className="muted">Your workspace</span><strong className="stat capitalize">{user.role}</strong><Link className="text-link" to="/history">View prediction history →</Link></div></div><DataState {...model} /><ModelSummary model={model.data} /></>
}
