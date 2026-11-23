import { useEffect, useRef, useState } from 'react'

let sdkLoading = null
function loadGoogleSdk() {
  if (window.google?.accounts?.id) return { promise: Promise.resolve(window.google.accounts.id), release() {} }
  if (!sdkLoading) {
    const task = { consumers: 0, cancel: null, promise: null }
    task.promise = new Promise((resolve, reject) => {
    let script = document.getElementById('google-identity')
    const created = !script
    if (!script) {
      script = document.createElement('script')
      script.id = 'google-identity'
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
    }
    function cleanup() { clearTimeout(timer); script.removeEventListener('load', loaded); script.removeEventListener('error', failed) }
    function failed() { cleanup(); script.remove(); reject(new Error('Google sign-in could not load. Check your connection or use email and password.')) }
    task.cancel = () => { cleanup(); script.remove(); if (sdkLoading === task) sdkLoading = null; reject(new Error('Google sign-in loading was cancelled.')) }
    function loaded() {
      if (!window.google?.accounts?.id) { failed(); return }
      cleanup(); resolve(window.google.accounts.id)
    }
    const timer = setTimeout(failed, 15000)
    script.addEventListener('load', loaded)
    script.addEventListener('error', failed)
    if (created) document.head.appendChild(script)
    }).finally(() => { if (sdkLoading === task) sdkLoading = null })
    sdkLoading = task
  }
  const task = sdkLoading
  task.consumers++
  let released = false
  return { promise: task.promise, release() {
    if (released) return
    released = true
    task.consumers--
    if (task.consumers === 0 && sdkLoading === task) task.cancel()
  } }
}

export default function GoogleSignInButton({ onCredential, disabled = false }) {
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const button = useRef(null)
  const latestCallback = useRef(onCredential)
  const disabledRef = useRef(disabled)
  latestCallback.current = onCredential
  disabledRef.current = disabled
  const pending = useRef(false)
  const waitTimer = useRef(null)
  const [fedcm, setFedcm] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    if (!clientId) { setLoading(false); return }
    let active = true
    pending.current = false
    setProcessing(false); setLoading(true); setError(''); setStatus('')
    clearTimeout(waitTimer.current)
    async function receive(response) {
      if (!active || pending.current || disabledRef.current) return
      clearTimeout(waitTimer.current)
      if (typeof response?.credential !== 'string' || !response.credential.trim()) {
        setStatus(''); setError('Google did not return a sign-in credential. Please try again.'); return
      }
      pending.current = true; setProcessing(true); setError(''); setStatus('Completing Google sign-in…')
      try { await latestCallback.current(response.credential) }
      catch (e) { if (active) setError(e?.message || 'Google sign-in could not be completed. Please try again.') }
      finally { if (active) { pending.current = false; setProcessing(false); setStatus('') } }
    }
    const sdkLoad = loadGoogleSdk()
    sdkLoad.promise.then(sdk => {
      if (!active || !button.current) return
      try {
        sdk.initialize({ client_id: clientId, callback: receive, ux_mode: 'popup', use_fedcm_for_button: fedcm, auto_select: false, button_auto_select: false })
        button.current.replaceChildren()
        sdk.renderButton(button.current, { theme: 'outline', size: 'large', text: 'continue_with', width: 280, click_listener: () => {
          if (!active || pending.current || disabledRef.current) return
          setError(''); setStatus('Waiting for Google. Complete sign-in in the Google window or browser dialog.')
          clearTimeout(waitTimer.current)
          waitTimer.current = setTimeout(() => {
            if (active && !pending.current) { setStatus(''); setError('Google has not returned a response yet. Check for a blocked popup, retry, or use popup sign-in.') }
          }, 20000)
        } })
        setLoading(false)
      } catch { setLoading(false); setError('Google sign-in could not start. Please retry or use email and password.') }
    }).catch(e => { if (active) { setLoading(false); setError(e.message) } })
    return () => { active = false; clearTimeout(waitTimer.current); sdkLoad.release() }
  }, [clientId, fedcm, attempt])
  if (!clientId) return <p className="muted small">Google sign-in will be available once the deployment is configured.</p>
  const blocked = disabled || processing
  return <div className="google-sign-in">
    {loading && <p role="status" className="muted small">Loading Google sign-in…</p>}
    <div className={`google-button ${blocked ? 'busy' : ''}`} ref={button} aria-disabled={blocked} style={blocked ? { pointerEvents: 'none', opacity: 0.5 } : undefined} />
    {status && <p role="status" className="muted small">{status}</p>}
    {error && <div className="notice error" role="alert">{error}<button type="button" className="text-button" disabled={blocked} onClick={() => setAttempt(value => value + 1)}>Retry Google sign-in</button></div>}
    {error && <button type="button" className="text-button small" disabled={blocked || loading} onClick={() => { setFedcm(value => !value); setAttempt(value => value + 1) }}>{fedcm ? 'Use popup sign-in' : 'Use browser sign-in'}</button>}
  </div>
}
