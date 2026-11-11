import { useState } from 'react'
import { DataState, useResource } from '../components/DataState.jsx'
import Pagination from '../components/Pagination.jsx'
import { ModelSummary } from './Dashboard.jsx'
import { PredictionTable } from './History.jsx'
import { formatDate } from '../lib/api.js'
export default function Admin() {
  const [userSkip, setUserSkip] = useState(0)
  const [predictionSkip, setPredictionSkip] = useState(0)
  const limit = 20
  const overview = useResource('/admin/overview')
  const users = useResource(`/admin/users?limit=${limit}&skip=${userSkip}`)
  const predictions = useResource(`/admin/predictions?limit=${limit}&skip=${predictionSkip}`)
  const data = overview.data
  return <><div className="page-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>Platform overview</h1><p className="muted">Monitor users, predictions and model performance in one place.</p></div><button className="secondary" onClick={() => { overview.retry(); users.retry(); predictions.retry() }}>Refresh data</button></div><DataState {...overview} />{data && <><div className="stats-grid"><div className="card"><span className="muted">Registered users</span><strong className="stat">{data.users_count}</strong></div><div className="card"><span className="muted">Saved predictions</span><strong className="stat">{data.predictions_count}</strong></div><div className="card"><span className="muted">Accounts by role</span><div className="role-counts">{Object.entries(data.roles || {}).map(([role, count]) => <span key={role} className="capitalize">{role}<strong>{count}</strong></span>)}</div></div></div><ModelSummary model={data.model} /></>}<section className="card" aria-label="All platform predictions"><h2>All predictions</h2><DataState {...predictions} />{predictions.data && <>{predictions.data.items?.length ? <PredictionTable items={predictions.data.items} includeUser /> : <p className="muted">No predictions have been saved yet.</p>}<Pagination skip={predictionSkip} limit={limit} total={predictions.data.total} setSkip={setPredictionSkip} loading={predictions.loading} /></>}</section><section className="card" aria-label="All platform users"><h2>Registered users</h2><DataState {...users} />{users.data && <>{users.data.items?.length ? <div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{users.data.items.map(user => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td className="capitalize">{user.role}</td><td>{formatDate(user.created_at)}</td></tr>)}</tbody></table></div> : <p className="muted">No users found.</p>}<Pagination skip={userSkip} limit={limit} total={users.data.total} setSkip={setUserSkip} loading={users.loading} /></>}</section></>
}
