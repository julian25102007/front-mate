import { useState } from 'react'
import { useParams } from 'react-router-dom'
import ParcelShell from '@/components/ui/ParcelShell'
import useParcel from '@/hooks/useParcel'
import { comparePeriods } from '@/api/parcelExtras'
import { errorMessage } from '@/utils/errors'

const PERIOD_FIELDS = [
  ['rainMm', 'Lluvia (mm)'],
  ['rainyDays', 'Días con lluvia'],
  ['maxDailyMm', 'Máxima diaria (mm)'],
  ['completenessPct', 'Completitud (%)'],
  ['cn', 'CN'],
  ['runoffMm', 'Escurrimiento (mm)'],
  ['volumeM3', 'Volumen (m³)'],
]

// Compara dos periodos agrícolas de la misma parcela (RF-09.9).
export default function PeriodComparison() {
  const { id } = useParams()
  const { data, loading, error } = useParcel(id)
  const [dates, setDates] = useState({ aStart: '', aEnd: '', bStart: '', bEnd: '' })
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)
  const [runError, setRunError] = useState(null)

  const run = async (e) => {
    e.preventDefault()
    setBusy(true)
    setRunError(null)
    try {
      setResult(await comparePeriods(id, dates))
    } catch (err) {
      setResult(null)
      setRunError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <ParcelShell parcelId={id} loading={loading} error={error} title="Comparación de periodos" subtitle={data?.parcel.name}>
      <div className="page">
        <section className="box">
          <h2>Elige dos periodos</h2>
          <form onSubmit={run}>
            <div className="form-grid">
              {[['aStart', 'Periodo A: inicio'], ['aEnd', 'Periodo A: fin'], ['bStart', 'Periodo B: inicio'], ['bEnd', 'Periodo B: fin']].map(([k, label]) => (
                <label key={k} className="field">
                  {label}
                  <input type="date" required value={dates[k]} onChange={(e) => setDates({ ...dates, [k]: e.target.value })} />
                </label>
              ))}
            </div>
            <div className="form-actions">
              <button type="submit" className="primary" disabled={busy}>{busy ? 'Comparando…' : 'Comparar periodos'}</button>
            </div>
            {runError && <p className="error">{runError}</p>}
          </form>
        </section>

        {result && (
          <section className="box">
            <h2>Resultado</h2>
            <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Indicador</th><th>Periodo A</th><th>Periodo B</th></tr></thead>
              <tbody>
                {PERIOD_FIELDS.map(([key, label]) => (
                  <tr key={key}>
                    <td>{label}</td>
                    <td>{result.periodA[key] ?? '—'}</td>
                    <td>{result.periodB[key] ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            <p>
              Cambio de lluvia: {result.changes.rainPct ?? '—'} % · Cambio de escurrimiento: {result.changes.runoffPct ?? '—'} % ·
              Cambio de CN: {result.changes.cnDelta} · Mismo DEM: {result.changes.sameDem ? 'sí' : 'no'}
            </p>
            <small className="muted">Escurrimiento estimado con SCS-CN; no es una medición.</small>
          </section>
        )}
      </div>
    </ParcelShell>
  )
}
