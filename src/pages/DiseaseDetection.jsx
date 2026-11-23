import { useEffect, useRef, useState } from 'react'
import { DataState, useResource } from '../components/DataState.jsx'
import Pagination from '../components/Pagination.jsx'
import DiseaseAdvice from '../components/DiseaseAdvice.jsx'
import { api, formatDate } from '../lib/api.js'

const MAX_BYTES = 5 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export function diseaseLabel(value) {
  return String(value || 'Unavailable').replace(/[_-]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase())
}
export function diseaseScore(value) {
  return typeof value === 'number' && Number.isFinite(value) ? `${value.toFixed(1)}%` : 'Unavailable'
}

function validMetric(value) { return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1 }
function evaluationSource(value) {
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) ? url.href : null }
  catch { return null }
}
export function DiseaseModelMetrics({ metrics = {} }) {
  const publisher = metrics.publisher_evaluation
  const source = evaluationSource(publisher?.source_url)
  return <>
    {validMetric(metrics.best_val_macro_f1) && <p className="muted small">Supplied validation macro F1: <strong>{metrics.best_val_macro_f1.toFixed(3)}</strong> (checkpoint metric).</p>}
    {metrics.status === 'reproduced_publisher_test_split' && validMetric(metrics.test_accuracy) && <div className="notice" aria-label="Locally reproduced model evaluation">
      <p className="small"><strong>Locally reproduced on the publisher’s fixed test split</strong>{Number.isInteger(metrics.sample_count) && metrics.sample_count > 0 ? ` · ${metrics.sample_count.toLocaleString()} images` : ''}</p>
      <p className="small">Accuracy: <strong>{(metrics.test_accuracy * 100).toFixed(2)}%</strong>{validMetric(metrics.test_macro_f1) ? <> · Macro F1: <strong>{metrics.test_macro_f1.toFixed(3)}</strong></> : null}</p>
      <p className="small">This reproduces the publisher’s held-out split; it does not establish accuracy on independent field photos.</p>
    </div>}
    {publisher && (validMetric(publisher.accuracy) || validMetric(publisher.macro_f1)) && <div className="notice" aria-label="Publisher-reported model evaluation">
      <p className="small"><strong>Publisher-reported evaluation</strong>{Number.isInteger(publisher.sample_count) && publisher.sample_count > 0 ? ` · ${publisher.sample_count.toLocaleString()} images` : ''}</p>
      {validMetric(publisher.accuracy) && <p className="small">Publisher-reported accuracy: <strong>{(publisher.accuracy * 100).toFixed(2)}%</strong></p>}
      {validMetric(publisher.macro_f1) && <p className="small">Publisher-reported macro F1: <strong>{publisher.macro_f1.toFixed(3)}</strong></p>}
      <p className="small">These figures are reported by the model publisher, not independently verified here.</p>
      {publisher.provenance && <p className="small">{publisher.provenance}</p>}
      {source && <a className="text-link" href={source} target="_blank" rel="noreferrer">View publisher’s evaluation ↗</a>}
    </div>}
    {validMetric(metrics.supplied_confusion_matrix?.accuracy) && <div className="notice"><p className="small">Supplied evaluation-chart accuracy: <strong>{(metrics.supplied_confusion_matrix.accuracy * 100).toFixed(2)}%</strong> · {metrics.supplied_confusion_matrix.correct_count}/{metrics.supplied_confusion_matrix.sample_count} images in the chart.</p><p className="small">{metrics.supplied_confusion_matrix.provenance}</p></div>}
    <p className="muted small">{metrics.caveat || metrics.note || 'Independent test accuracy has not been verified with a held-out image dataset.'}</p>
  </>
}

export default function DiseaseDetection() {
  const model = useResource('/disease/model')
  const [skip, setSkip] = useState(0)
  const history = useResource(`/disease/predictions?limit=20&skip=${skip}`)
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [guidance, setGuidance] = useState({ plan: null, loading: false, error: '' })
  const generation = useRef(0)
  const guidanceRequest = useRef(null)
  const fileInput = useRef(null)
  const output = useRef(null)
  useEffect(() => () => { generation.current++; guidanceRequest.current?.abort() }, [])
  function resetGuidance() {
    generation.current++
    guidanceRequest.current?.abort()
    guidanceRequest.current = null
    setGuidance({ plan: null, loading: false, error: '' })
    return generation.current
  }
  async function loadGuidance(prediction, currentGeneration, create = true) {
    const controller = new AbortController()
    guidanceRequest.current?.abort()
    guidanceRequest.current = controller
    const isCurrent = () => generation.current === currentGeneration && guidanceRequest.current === controller
    setGuidance({ plan: null, loading: true, error: '' })
    try {
      const response = await api(`/disease/predictions/${encodeURIComponent(prediction.id)}/recommendations`, { ...(create ? { method: 'POST' } : {}), signal: controller.signal })
      const plan = create ? response : response.items?.[0] || null
      if (isCurrent()) setGuidance({ plan: plan?.prediction_id === prediction.id ? plan : null, loading: false, error: '' })
    } catch (e) {
      if (isCurrent() && e.name !== 'AbortError') setGuidance({ plan: null, loading: false, error: e.message || 'Please try again.' })
    }
  }
  function viewSaved(prediction) {
    const currentGeneration = resetGuidance()
    setFile(null); setError(''); setResult(prediction)
    if (fileInput.current) fileInput.current.value = ''
    void loadGuidance(prediction, currentGeneration, false)
  }
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  useEffect(() => {
    if (!result) return
    output.current?.scrollIntoView?.({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    output.current?.focus({ preventScroll: true })
  }, [result])
  function chooseFile(event) {
    resetGuidance()
    const selected = event.target.files?.[0]
    setResult(null); setError(''); setFile(null)
    if (!selected) return
    if (!IMAGE_TYPES.includes(selected.type)) {
      setError('Choose a JPEG, PNG or WebP image.'); event.target.value = ''; return
    }
    if (selected.size > MAX_BYTES) {
      setError('This image is too large. Choose a file of 5 MB or less.'); event.target.value = ''; return
    }
    if (!selected.size) {
      setError('This file is empty. Choose a readable leaf photograph.'); event.target.value = ''; return
    }
    setFile(selected)
  }
  function clearFile() {
    resetGuidance()
    setFile(null); setResult(null); setError('')
    if (fileInput.current) fileInput.current.value = ''
  }
  async function submit(event) {
    event.preventDefault()
    if (busy) return
    if (!file) { setError('Choose a rice leaf photograph before running detection.'); return }
    const currentGeneration = resetGuidance()
    setBusy(true); setError(''); setResult(null)
    const payload = new FormData()
    payload.append('file', file)
    try {
      const prediction = await api('/disease/predictions', { method: 'POST', body: payload })
      if (generation.current !== currentGeneration) return
      setResult(prediction)
      void loadGuidance(prediction, currentGeneration)
      if (skip) setSkip(0)
      else history.retry()
    } catch (e) { if (generation.current === currentGeneration) setError(e.message || 'The image could not be analysed. Please try again.') }
    finally { if (generation.current === currentGeneration) setBusy(false) }
  }
  const metadata = model.data
  return <>
    <div className="page-heading"><div><span className="eyebrow">A CLOSER LOOK AT YOUR CROP</span><h1>Rice disease detection</h1><p className="muted">Upload a clear rice leaf photograph for a model-based classification.</p></div><span className="role-pill">Rice leaves only</span></div>
    <div className="disease-layout">
      <section className="card disease-upload"><div className="section-heading"><h2>Choose a leaf photograph</h2><span className="muted small">JPEG, PNG or WebP · Up to 5 MB</span></div><p className="muted small">Use a sharp, well-lit photograph of one rice leaf. Keep the leaf in focus and avoid a busy background.</p><form onSubmit={submit}>
        <label htmlFor="disease-image">Rice leaf image<input ref={fileInput} id="disease-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} disabled={busy} aria-describedby="disease-upload-note" /></label>
        <p id="disease-upload-note" className="muted small">Your image is sent to the backend for analysis. Saved history contains the classification, not the image.</p>
        {preview && <figure className="disease-preview"><img src={preview} alt="Selected rice leaf photograph" /><figcaption className="muted small">{file?.name} · {file ? (file.size / 1024).toFixed(0) : 0} KB</figcaption></figure>}
        {error && <div className="notice error" role="alert">{error}</div>}
        <div className="form-actions"><button className="secondary" type="button" onClick={clearFile} disabled={busy || (!file && !result)}>Clear image</button><button className="primary" type="submit" disabled={busy || model.loading || !!model.error}>{busy ? 'Analysing your leaf…' : 'Detect disease'}</button></div>
      </form></section>
      <section className="card disease-result" aria-label="Disease classification result" aria-busy={busy} aria-live="polite" ref={output} tabIndex={-1}>
        <span className="eyebrow">MODEL CLASSIFICATION</span>
        {busy ? <div className="plan-loading" role="status"><span className="loading-orbit" aria-hidden="true" /><h2>Looking at the leaf.</h2><p className="muted">Running the supplied trained rice classifier.</p></div> : result ? <><h2>{diseaseLabel(result.predicted_disease)}</h2><div className="disease-scores"><span className="muted small">Model probability score</span><strong>{diseaseScore(result.confidence)}</strong></div><p className="muted small">{result.confidence_note || 'This is an uncalibrated classifier score, not the probability of a confirmed diagnosis.'}</p><p className="notice">A machine classification is not a confirmed diagnosis. The model cannot reliably reject non-rice or non-leaf images.</p><span className="muted small">Saved to your private detection history.</span><DiseaseAdvice plan={guidance.plan?.prediction_id === result.id ? guidance.plan : null} loading={guidance.loading} error={guidance.error} onRequest={() => loadGuidance(result, generation.current)} /></> : <><h2>A clearer view starts here.</h2><p className="muted">Your classification will appear here after you upload a photograph and run detection.</p><p className="muted small">This tool does not determine disease severity or prescribe treatment.</p></>}
      </section>
    </div>
    <section className="card disease-limitations"><div className="section-heading"><h2>Know the model’s limits</h2><span className="role-pill">Existing trained model</span></div><DataState {...model} />{metadata && <><p className="muted">{metadata.name || 'Supplied rice leaf image classifier'}{metadata.architecture ? ` · ${metadata.architecture}` : ''}</p><p className="muted small">Supported classes: {(metadata.classes || []).map(diseaseLabel).join(', ') || 'See model metadata.'}</p><DiseaseModelMetrics metrics={metadata.metrics} /></>}<p className="muted small">Use this result as a prompt for a field check. Unfamiliar conditions and images outside the supported rice classes may still receive a confident label.</p></section>
    <section className="card disease-history" aria-label="Private disease detection history"><div className="section-heading"><h2>Your detection history</h2><span className="muted small">Private to your account</span></div><DataState {...history} />{history.data && <>{history.data.items?.length ? <div className="table-scroll"><table><thead><tr><th>Photograph</th><th>Classification</th><th>Model score</th><th>Created</th><th>Guidance</th></tr></thead><tbody>{history.data.items.map(item => <tr key={item.id}><td>{item.filename || 'Leaf photograph'}</td><td>{diseaseLabel(item.predicted_disease)}</td><td>{diseaseScore(item.confidence)}</td><td>{formatDate(item.created_at)}</td><td><button type="button" className="text-button" disabled={busy} onClick={() => viewSaved(item)}>View result &amp; guidance</button></td></tr>)}</tbody></table></div> : <div className="empty-state"><h3>No detections yet.</h3><p className="muted">Your saved rice leaf classifications will appear here.</p></div>}<Pagination skip={skip} limit={20} total={history.data.total} setSkip={setSkip} loading={history.loading || busy} /></>}</section>
  </>
}
