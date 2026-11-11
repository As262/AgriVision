export default function Pagination({ skip, limit, total, setSkip, loading = false }) {
  if (!total || total <= limit) return null
  return <nav className="pagination" aria-label="Results pages"><span className="muted small">{skip + 1}–{Math.min(skip + limit, total)} of {total}</span><button className="secondary" disabled={loading || skip === 0} onClick={() => setSkip(Math.max(0, skip - limit))}>Previous</button><button className="secondary" disabled={loading || skip + limit >= total} onClick={() => setSkip(skip + limit)}>Next</button></nav>
}
