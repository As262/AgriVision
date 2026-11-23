import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { DataState, useResource } from '../components/DataState.jsx'
import Pagination from '../components/Pagination.jsx'
import { formatDate, formatYield, post } from '../lib/api.js'

export function AdvicePlan({ plan }) {
  return <section className="advice-plan" aria-label="Your farming recommendations">
    <div className="plan-intro"><div className="section-heading"><span className="eyebrow">YOUR FIELD ACTION PLAN</span><span className="role-pill">AI-assisted</span></div><h2>Small steps. A stronger season.</h2><p>{plan.advice.summary}</p><div className="plan-meta"><span>{formatDate(plan.created_at)}</span><span>{plan.cached ? 'Saved plan reused' : 'Saved to your workspace'}</span></div>{plan.goal && <p className="plan-goal"><strong>Your focus:</strong> {plan.goal}</p>}</div>
    <div className="advice-actions">{plan.advice.actions.map((action, index) => <article className="card advice-action" key={`${index}-${action.title}`}><div className="action-topline"><span className="action-number">{String(index + 1).padStart(2, '0')}</span><span className={`priority priority-${action.priority}`}>{action.priority} priority</span></div><h3>{action.title}</h3><p className="muted">{action.reason}</p><ul>{action.steps.map((step, i) => <li key={i}>{step}</li>)}</ul></article>)}</div>
    <section className="card advice-check"><h3>Before you make changes</h3><ul>{plan.advice.cautions.map((caution, i) => <li key={i}>{caution}</li>)}</ul><p className="muted small">AI guidance can be wrong. Verify field-specific decisions with a local agronomist. No yield increase is guaranteed.</p></section>
  </section>
}

export default function Recommendations() {
  const [params, setParams] = useSearchParams()
  const [skip, setSkip] = useState(0)
  const predictions = useResource(`/predictions?limit=20&skip=${skip}`)
  const selectedId = params.get('prediction') || predictions.data?.items?.[0]?.id || ''
  const selected = useResource(selectedId ? `/predictions/${encodeURIComponent(selectedId)}` : null)
  const history = useResource(selectedId ? `/recommendations?prediction_id=${encodeURIComponent(selectedId)}&limit=10` : null)
  const [goal, setGoal] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const outputRef = useRef(null)
  useEffect(() => { setResult(null); setError(''); setGoal('') }, [selectedId])
  useEffect(() => {
    if (!result || result.prediction_id !== selectedId) return
    outputRef.current?.scrollIntoView?.({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    outputRef.current?.focus({ preventScroll: true })
  }, [result, selectedId])
  const plan = result?.prediction_id === selectedId ? result : history.data?.items?.[0]
  async function generate(event) {
    event.preventDefault()
    if (!selected.data || busy) return
    setBusy(true); setError('')
    try {
      const generated = await post('/recommendations', { prediction_id: selectedId, goal: goal.trim() })
      setResult(generated)
      history.retry()
    } catch (e) { setError(e.message) }
    finally { setBusy(false) }
  }
  const hasPredictions = predictions.data?.total > 0
  return <>
    <div className="page-heading"><div><span className="eyebrow">FROM INSIGHT TO ACTION</span><h1>A better plan for your field.</h1><p className="muted">Practical recommendations, grounded in your crop and growing conditions.</p></div><span className="service-tag"><span className="status-dot" />Powered by Groq</span></div>
    <DataState {...predictions} />
    {predictions.data && !hasPredictions && !selectedId ? <section className="card empty-state recommendation-empty"><span className="empty-mark" aria-hidden="true">↗</span><h2>Start with a yield prediction.</h2><p className="muted">Save your crop, soil and climate inputs first. We’ll use those details to build a useful action plan for your field.</p><Link className="primary" to="/yield-prediction">Predict yield</Link></section> : (hasPredictions || selectedId) && <div className="recommendation-layout">
      <aside className="recommendation-controls">
        <section className="card"><span className="eyebrow">01 · CHOOSE YOUR FIELD DATA</span><h2>Make it personal.</h2><p className="muted small">Choose a saved prediction, then tell us what you want to improve.</p><form onSubmit={generate}>
          <label htmlFor="recommendation-prediction">Saved prediction<select id="recommendation-prediction" value={selectedId} disabled={busy || predictions.loading} onChange={e => setParams({ prediction: e.target.value })}>
            {selectedId && !predictions.data?.items?.some(item => item.id === selectedId) && <option value={selectedId}>{selected.data ? `${selected.data.inputs.crop} · ${selected.data.inputs.state}` : 'Selected prediction'}</option>}
            {predictions.data?.items?.map(item => <option key={item.id} value={item.id}>{item.inputs.crop} · {item.inputs.state} · {formatDate(item.created_at)}</option>)}
          </select></label>
          <Pagination skip={skip} limit={20} total={predictions.data?.total} setSkip={setSkip} loading={busy || predictions.loading} />
          <DataState {...selected} />
          {selected.data && <div className="field-snapshot"><span className="muted small">{selected.data.inputs.season} · {selected.data.inputs.year}</span><strong>{formatYield(selected.data.yield_tpha)} <small>t/ha estimated yield</small></strong><span className="muted small">Based on your saved measurements.</span></div>}
          <label htmlFor="recommendation-goal">What would you like to improve? <span className="muted small">Optional</span><textarea id="recommendation-goal" maxLength={500} rows={4} value={goal} disabled={busy} onChange={e => setGoal(e.target.value)} placeholder="For example: improve water use while keeping input costs low." /></label>
          <span className="character-count muted small">{goal.length}/500</span>
          {error && <div className="notice error" role="alert">{error}</div>}
          <button className="primary full" disabled={busy || !selected.data}>{busy ? 'Preparing your action plan…' : 'Get recommendations'}</button>
          <p className="muted small data-note">Your field inputs and focus are sent to Groq to prepare the plan. Your account details stay private.</p>
        </form></section>
        <div className="guidance-note"><span className="eyebrow">THOUGHTFUL, NOT ONE-SIZE-FITS-ALL</span><p>Good recommendations start with accurate measurements. Use a current soil test and seasonal weather data.</p></div>
        <DataState {...history} />
        {!!history.data?.items?.length && <section className="card saved-plans"><h3>Recent plans for this prediction</h3>{history.data.items.map(item => <button type="button" className={`saved-plan ${plan?.id === item.id ? 'selected' : ''}`} key={item.id} onClick={() => { setResult(item); setGoal(item.goal || '') }}><strong>{item.goal || 'General yield planning'}</strong><span className="muted small">{formatDate(item.created_at)}</span></button>)}</section>}
      </aside>
      <div className="recommendation-output" aria-busy={busy} ref={outputRef} tabIndex={-1}>
        {busy ? <section className="card plan-loading" role="status"><span className="loading-orbit" aria-hidden="true" /><span className="eyebrow">PUTTING YOUR DATA TO WORK</span><h2>Preparing a practical plan.</h2><p className="muted">Looking at your crop, soil and seasonal conditions.</p></section> : plan ? <AdvicePlan plan={plan} /> : <section className="card plan-placeholder"><div className="plan-illustration" aria-hidden="true"><span /><span /><span /></div><span className="eyebrow">A CLEARER NEXT STEP</span><h2>Your next season,<br />with a little more direction.</h2><p className="muted">Get a prioritized action plan covering field checks, water management and ways to make more informed input decisions.</p><div className="plan-topics"><span>Soil & nutrients</span><span>Water use</span><span>Crop care</span></div></section>}
      </div>
    </div>}
  </>
}
