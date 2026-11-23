import { useState } from 'react'
import Pagination from '../components/Pagination.jsx'
import { Link } from 'react-router-dom'
import { DataState, useResource } from '../components/DataState.jsx'
import { formatDate, formatYield } from '../lib/api.js'
export function PredictionTable({ items = [], includeUser = false }) {
  return <div className="table-scroll"><table><thead><tr>{includeUser && <th>User</th>}<th>Crop / location</th><th>Season</th><th>Yield (t/ha)</th><th>Created</th>{!includeUser && <th>Next step</th>}</tr></thead><tbody>{items.map((item, i) => <tr key={item.id || i}>{includeUser && <td>{item.user?.email || item.user_email || item.user_id || '—'}</td>}<td><strong>{item.inputs?.crop || '—'}</strong><span className="muted table-sub">{item.inputs?.state || '—'}</span></td><td>{item.inputs?.season || '—'}</td><td className="yield-cell">{formatYield(item.yield_tpha)}</td><td>{formatDate(item.created_at)}</td>{!includeUser && <td><Link className="text-link" to={`/recommendations?prediction=${item.id}`}>View recommendations ↗</Link></td>}</tr>)}</tbody></table></div>
}
export default function History() {
  const [skip, setSkip] = useState(0)
  const limit = 20
  const resource = useResource(`/predictions?limit=${limit}&skip=${skip}`)
  return <><div className="page-heading"><div><span className="eyebrow">YOUR RECORDS</span><h1>Prediction history</h1><p className="muted">Review your saved yield estimates.</p></div><Link className="primary" to="/yield-prediction">New prediction</Link></div><DataState {...resource} />{resource.data && <section className="card"><div className="section-heading"><h2>Saved predictions</h2><span className="muted small">{resource.data.total} total</span></div>{resource.data.items?.length ? <PredictionTable items={resource.data.items} /> : <div className="empty-state"><h3>Your next season starts here.</h3><p className="muted">You haven’t saved any predictions yet.</p><Link className="primary" to="/yield-prediction">Make your first prediction</Link></div>}<Pagination skip={skip} limit={limit} total={resource.data.total} setSkip={setSkip} loading={resource.loading} /></section>}</>
}

