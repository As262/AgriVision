import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
export function useResource(path) {
  const [state, setState] = useState({ data: null, error: '', loading: true })
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    let active = true
    setState(previous => ({ ...previous, loading: true, error: '' }))
    api(path).then(data => active && setState({ data, error: '', loading: false })).catch(error => active && setState({ data: null, error: error.message, loading: false }))
    return () => { active = false }
  }, [path, revision])
  return { ...state, retry: () => setRevision(value => value + 1) }
}
export function DataState({ loading, error, retry }) {
  if (loading) return <div className="notice" role="status">Loading… The free server may need a moment to start.</div>
  if (error) return <div className="notice error" role="alert">{error}{retry && <button className="secondary" onClick={retry}>Try again</button>}</div>
  return null
}
