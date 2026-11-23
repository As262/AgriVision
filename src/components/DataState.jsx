import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
export function useResource(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    if (!path) { setState({ data: null, loading: false, error: '' }); return }
    setState({ data: null, loading: true, error: '' })
    api(path).then(data => active && setState({ data, error: '', loading: false })).catch(error => active && setState({ data: null, error: error.message, loading: false }))
    return () => { active = false }
  }, [path, revision])
  return { ...state, retry: () => setRevision(value => value + 1) }
}
export function DataState({ loading, error, retry }) {
  if (loading) return <div className="notice loading-state" role="status"><span className="loading-dot" aria-hidden="true" />Loading your workspace…</div>
  if (error) return <div className="notice error" role="alert">{error}{retry && <button className="secondary" onClick={retry}>Try again</button>}</div>
  return null
}
