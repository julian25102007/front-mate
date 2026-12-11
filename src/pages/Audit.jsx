import { useState } from 'react'
import useAsync from '@/hooks/useAsync'
import { listAudit } from '@/api/audit'
import { errorMessage } from '@/utils/errors'

function formatDate(value) {
  if (!value) return ''
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? value : d.toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' })
}

export default function Audit() {
  const [filters, setFilters] = useState({ action: '', from: '', to: '' })
  const [applied, setApplied] = useState({})
  const audit = useAsync(() => listAudit(applied), [JSON.stringify(applied)])

  const apply = (e) => {
    e.preventDefault()
    const clean = Object.fromEntries(Object.entries(filters).filter(([, v]) => v))
    setApplied(clean)
  }

  return (
    <div className="page">
      <h1>Bitácora</h1>
      <p className="page-sub">Qué hizo cada usuario y cuándo.</p>

      <section className="box">
        <form onSubmit={apply}>
          <div className="form-grid">
            <label className="field">
              Acción
              <input value={filters.action} onChange={(e) => setFilters({ ...filters, action: e.target.value })} placeholder="Por ejemplo: user" />
            </label>
            <label className="field">
              Desde
              <input type="date" value={filters.from} onChange={(e) => setFilters({ ...filters, from: e.target.value })} />
            </label>
            <label className="field">
              Hasta
              <input type="date" value={filters.to} onChange={(e) => setFilters({ ...filters, to: e.target.value })} />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="primary">Buscar</button>
          </div>
        </form>
      </section>

      {audit.loading && <p>Cargando bitácora…</p>}
      {audit.error && <p className="error">{errorMessage(audit.error)}</p>}

      {audit.data && (
        <section className="box">
          <p className="page-sub">{audit.data.total} registros</p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>Fecha</th><th>Usuario</th><th>Acción</th><th>Sobre</th></tr>
              </thead>
              <tbody>
                {audit.data.items.map((a) => (
                  <tr key={a.id}>
                    <td>{formatDate(a.createdAt)}</td>
                    <td>{a.userName ?? '—'}</td>
                    <td>{a.action}</td>
                    <td>{a.entity ?? ''}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  )
}
