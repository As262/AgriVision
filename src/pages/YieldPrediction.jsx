import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DataState, useResource } from '../components/DataState.jsx'
import { formatYield, post } from '../lib/api.js'
import ProfitCalculator from '../components/ProfitCalculator.jsx'

export default function YieldPrediction() {
  const model = useResource('/model')
  const [values, setValues] = useState({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setResult(null)
    const payload = Object.fromEntries(model.data.features.map(feature => [feature.name, feature.type === 'number' ? Number(values[feature.name]) : values[feature.name]]))
    try { setResult(await post('/predictions', payload)) } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  function update(name, value) { setValues(previous => ({ ...previous, [name]: value })); setResult(null) }
  const groups = [['Crop & location', ['crop', 'state', 'season', 'year']], ['Soil conditions', ['N', 'P', 'K', 'pH']], ['Weather conditions', ['avg_temp_c', 'total_rainfall_mm', 'avg_humidity_percent']]]
  return <>
    <div className="page-heading"><div><span className="eyebrow">PLAN WITH YOUR FIELD DATA</span><h1>Predict crop yield</h1><p className="muted">A few details about your field. A clearer estimate for your season.</p></div><span className="role-pill">Rice & Wheat</span></div>
    <DataState {...model} />
    {model.data && <div className="prediction-layout"><form onSubmit={submit}>
      {groups.map(([title, names], index) => <section className="card" key={title}><div className="section-heading"><h2><span className="step-number">0{index + 1}</span>{title}</h2></div><div className="form-grid">{model.data.features.filter(feature => names.includes(feature.name)).map(feature => <label key={feature.name} htmlFor={`field-${feature.name}`}><span>{feature.label}</span>{feature.unit && feature.name !== 'year' && <span className="muted small">{feature.unit}</span>}{feature.type === 'select' ? <select id={`field-${feature.name}`} name={feature.name} required value={values[feature.name] ?? ''} disabled={busy} onChange={e => update(feature.name, e.target.value)}><option value="">Select {feature.label.toLowerCase()}</option>{(feature.options || model.data.options?.[feature.name] || []).map(option => <option key={option} value={option}>{option}</option>)}</select> : <input id={`field-${feature.name}`} name={feature.name} type="number" placeholder={feature.name === 'year' ? `e.g. ${new Date().getFullYear()}` : undefined} required min={feature.min} max={feature.max} step={feature.name === 'year' ? '1' : 'any'} disabled={busy} value={values[feature.name] ?? ''} onChange={e => update(feature.name, e.target.value)} />}</label>)}</div></section>)}
      {error && <p className="notice error" role="alert">{error}</p>}
      <div className="form-actions"><button className="secondary" type="button" disabled={busy} onClick={() => { setValues({}); setResult(null); setError('') }}>Clear form</button><button className="primary" disabled={busy} type="submit">{busy ? 'Estimating and saving…' : 'Predict and save yield'}</button></div>
    </form><aside className="prediction-aside">
      <section className={`card result-card ${result ? 'has-result' : ''}`} aria-live="polite"><span className="eyebrow">YOUR ESTIMATE</span>{result ? <><h2>Prediction saved</h2><strong className="result-value">{formatYield(result.yield_tpha)}<small>t/ha</small></strong><p>{result.inputs.crop} · {result.inputs.state}<br />{result.inputs.season}, {result.inputs.year}</p><Link className="light-button result-recommendations" to={`/recommendations?prediction=${result.id}`}>Get recommendations ↗</Link><Link className="text-link" to="/history">View in your history →</Link></> : <><h2>{busy ? 'Working on your estimate…' : 'Ready when you are.'}</h2><p className="muted">Your yield estimate will appear here after you save the field details.</p></>}</section>
      {result && <ProfitCalculator yieldTpha={result.yield_tpha} />}
      <section className="card note-card"><h3>A guide for planning</h3><p className="muted small">Use a soil test and seasonal weather totals on the same scale as your source data. Estimates support planning, not a guaranteed harvest.</p><details><summary>Model limits & measurement units</summary><p className="muted small">{model.data.metrics?.caveat || 'Held-out accuracy is unverified.'}</p><p className="muted small">N/P/K units were not declared in the supplied dataset. Confirm them before using the results for field decisions.</p></details></section>
    </aside></div>}
  </>
}
