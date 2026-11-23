import { useState } from 'react'
import { DataState, useResource } from '../components/DataState.jsx'
import Pagination from '../components/Pagination.jsx'
import { ModelSummary } from './Dashboard.jsx'
import { PredictionTable } from './History.jsx'
import { formatDate } from '../lib/api.js'

export default function Admin() {
  const [userSkip, setUserSkip] = useState(0)
  const [predictionSkip, setPredictionSkip] = useState(0)
  const [diseaseSkip, setDiseaseSkip] = useState(0)
  const limit = 20
  const overview = useResource('/admin/overview')
  const users = useResource(`/admin/users?limit=${limit}&skip=${userSkip}`)
  const predictions = useResource(`/admin/predictions?limit=${limit}&skip=${predictionSkip}`)
  const disease = useResource(`/admin/disease/predictions?limit=${limit}&skip=${diseaseSkip}`)
  const data = overview.data
  return <>
    <div className="page-heading"><div><span className="eyebrow">ADMINISTRATION</span><h1>Platform overview</h1><p className="muted">Monitor users, predictions and model performance in one place.</p></div><button className="secondary" onClick={() => { overview.retry(); users.retry(); predictions.retry(); disease.retry() }}>Refresh data</button></div>
    <DataState {...overview} />
    {data && <><div className="stats-grid admin-stats"><div className="card"><span className="muted">Registered users</span><strong className="stat">{data.users_count}</strong></div><div className="card"><span className="muted">Saved yield predictions</span><strong className="stat">{data.predictions_count}</strong></div><div className="card"><span className="muted">Disease image checks</span><strong className="stat">{data.disease_predictions_count ?? 0}</strong></div><div className="card"><span className="muted">Accounts by role</span><div className="role-counts">{Object.entries(data.roles || {}).map(([role, count]) => <span key={role} className="capitalize">{role}<strong>{count}</strong></span>)}</div></div></div><ModelSummary model={data.model} /></>}
    <section className="card" aria-label="All platform predictions"><h2>All predictions</h2><DataState {...predictions} />{predictions.data && <>{predictions.data.items?.length ? <PredictionTable items={predictions.data.items} includeUser /> : <p className="muted">No predictions have been saved yet.</p>}<Pagination skip={predictionSkip} limit={limit} total={predictions.data.total} setSkip={setPredictionSkip} loading={predictions.loading} /></>}</section>
    <section className="card disease-history" aria-label="All platform disease checks"><h2>Disease image checks</h2><DataState {...disease} />{disease.data && <>{disease.data.items?.length ? <div className="table-scroll"><table><thead><tr><th>User</th><th>Image name</th><th>Model classification</th><th>Model score</th><th>Created</th></tr></thead><tbody>{disease.data.items.map(item => <tr key={item.id}><td>{item.user?.email || '—'}</td><td>{item.filename}</td><td>{item.predicted_disease}</td><td>{Number(item.confidence).toFixed(2)}%</td><td>{formatDate(item.created_at)}</td></tr>)}</tbody></table></div> : <p className="muted">No disease image checks have been saved yet.</p>}<Pagination skip={diseaseSkip} limit={limit} total={disease.data.total} setSkip={setDiseaseSkip} loading={disease.loading} /></>}</section>
    <section className="card" aria-label="All platform users"><h2>Registered users</h2><DataState {...users} />{users.data && <>{users.data.items?.length ? <div className="table-scroll"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th></tr></thead><tbody>{users.data.items.map(user => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td className="capitalize">{user.role}</td><td>{formatDate(user.created_at)}</td></tr>)}</tbody></table></div> : <p className="muted">No users found.</p>}<Pagination skip={userSkip} limit={limit} total={users.data.total} setSkip={setUserSkip} loading={users.loading} /></>}</section>
  </>
}
