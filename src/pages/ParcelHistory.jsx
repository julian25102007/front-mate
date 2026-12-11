import { useParams } from 'react-router-dom'
import ParcelShell from '@/components/ui/ParcelShell'
import useAsync from '@/hooks/useAsync'
import useParcel from '@/hooks/useParcel'
import { listSimulations } from '@/api/simulations'
import { parcelHistory } from '@/api/parcelExtras'

const CHANGES = {
  created: 'Parcela creada',
  'input:soil': 'Suelo cargado',
  'input:landCover': 'Cobertura de suelo cargada',
  'input:rainfall': 'Lluvia cargada',
}

// Historial de cambios de la parcela y de sus simulaciones (RF-03.10, RF-09.8, RF-11.5).
export default function ParcelHistory() {
  const { id } = useParams()
  const { data, loading, error } = useParcel(id)
  const changes = useAsync(() => parcelHistory(id), [id])
  const sims = useAsync(() => listSimulations(id), [id])

  return (
    <ParcelShell parcelId={id} loading={loading} error={error} title="Historial" subtitle={data?.parcel.name}>
      <div className="page">
        <section className="box">
          <h2>Cambios en la parcela</h2>
          {changes.loading && <p>Cargando…</p>}
          {changes.error && <p className="error">No se pudo cargar el historial.</p>}
          {changes.data && changes.data.length === 0 && <p className="muted">Sin cambios registrados.</p>}
          {changes.data && changes.data.length > 0 && (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Fecha</th><th>Usuario</th><th>Cambio</th></tr></thead>
              <tbody>
                {changes.data.map((h) => (
                  <tr key={h.id}>
                    <td>{new Date(h.createdAt).toLocaleString('es-MX')}</td>
                    <td>{h.userName ?? '—'}</td>
                    <td>{CHANGES[h.change] ?? h.change}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </section>
        <section className="box">
          <h2>Simulaciones realizadas</h2>
          {sims.loading && <p>Cargando…</p>}
          {sims.error && <p className="error">No se pudo cargar las simulaciones.</p>}
          {sims.data && sims.data.length === 0 && <p className="muted">Aún no hay simulaciones.</p>}
          {sims.data && sims.data.length > 0 && (
            <div className="table-wrap"><table className="table">
              <thead><tr><th>Fecha</th><th>Intensidad (mm/h)</th><th>Duración (min)</th><th>Escurrimiento (mm)</th></tr></thead>
              <tbody>
                {sims.data.map((s) => (
                  <tr key={s.id}>
                    <td>{new Date(s.createdAt).toLocaleString('es-MX')}</td>
                    <td>{s.params?.intensityMmH ?? '—'}</td>
                    <td>{s.params?.durationMin ?? '—'}</td>
                    <td>{s.stats?.runoffMm ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </section>
      </div>
    </ParcelShell>
  )
}
