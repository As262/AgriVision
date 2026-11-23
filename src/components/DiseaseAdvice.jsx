import { formatDate } from '../lib/api.js'

export default function DiseaseAdvice({ plan, loading, error, onRequest }) {
  return <section className="disease-advice disease-next-steps" aria-label="Disease guidance" aria-busy={loading}>
    <div className="section-heading"><h3>What to do next</h3><span className="role-pill">Powered by Groq</span></div>
    <p className="muted small">Your saved classification and model score are sent to Groq for guidance. Your photograph and account details are not sent.</p>
    {loading ? <div className="notice" role="status"><span className="loading-dot" aria-hidden="true" />Preparing your next steps…</div> : error ? <div className="notice error" role="alert"><p>Your classification is saved. Guidance could not be loaded: {error}</p><button type="button" className="secondary" onClick={onRequest}>Retry guidance</button></div> : plan ? <>
      <p className="disease-advice-summary">{plan.advice.summary}</p>
      <div className="disease-advice-actions">{plan.advice.actions.map((action, index) => <article className="disease-advice-action advice-action" key={`${index}-${action.title}`}><div className="action-topline"><span className="action-number">{String(index + 1).padStart(2, '0')}</span><span className={`priority priority-${['high', 'medium', 'low'].includes(action.priority) ? action.priority : 'medium'}`}>{action.priority} priority</span></div><h3>{action.title}</h3><p className="muted small">{action.reason}</p><ul>{action.steps.map((step, i) => <li key={i}>{step}</li>)}</ul></article>)}</div>
      <div className="disease-advice-cautions"><h3>Before taking action</h3><ul className="disease-guidance-cautions">{plan.advice.cautions.map((caution, i) => <li key={i}>{caution}</li>)}</ul><p className="muted small">AI guidance can be wrong. Confirm the condition with a local agricultural expert before treatment.</p></div>
      <p className="muted small">{formatDate(plan.created_at)} · {plan.cached ? 'Saved guidance reused' : 'Saved to your workspace'}</p>
    </> : <div className="disease-advice-empty"><p className="muted small">No saved guidance for this detection yet.</p><button type="button" className="secondary" onClick={onRequest}>Get guidance</button></div>}
  </section>
}


