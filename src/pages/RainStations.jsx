import { useState } from 'react'
import useAsync from '@/hooks/useAsync'
import { listStations, createStation, syncStations, listEvents, importEvents } from '@/api/rainStations'
import { errorMessage } from '@/utils/errors'

const EMPTY_STATION = { code: '', name: '', lng: '', lat: '', state: '', source: 'manual' }

export default function RainStations() {
  const [tick, setTick] = useState(0)
  const stations = useAsync(() => listStations(), [tick])
  const events = useAsync(() => listEvents({ limit: 200 }), [tick])
  const refresh = () => setTick((t) => t + 1)

  const [station, setStation] = useState(EMPTY_STATION)
  const [codes, setCodes] = useState('')
  const [file, setFile] = useState(null)
  const [importOpts, setImportOpts] = useState({ stationId: '', source: 'measured', dryRun: true })
  const [message, setMessage] = useState(null)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const run = async (fn, ok) => {
    setBusy(true)
    setError(null)
    setMessage(null)
    try {
      const result = await fn()
      setMessage(ok(result))
      refresh()
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    } finally {
      setBusy(false)
    }
  }

  const handleCreateStation = async (e) => {
    e.preventDefault()
    const ok = await run(
      () => createStation({ ...station, lng: Number(station.lng), lat: Number(station.lat), active: true }),
      () => 'Estación guardada.'
    )
    if (ok) setStation(EMPTY_STATION)
  }

  const handleSync = (e) => {
    e.preventDefault()
    const list = codes.split(',').map((c) => Number(c.trim())).filter((n) => Number.isInteger(n) && n > 0)
    if (list.length === 0) {
      setError('Escribe al menos una clave del SMN, por ejemplo 7202, 7203.')
      return
    }
    run(() => syncStations(list), (r) => `Sincronización enviada (trabajo ${r.jobId}).`)
  }

  const handleImport = (e) => {
    e.preventDefault()
    if (!file) return setError('Elige un archivo CSV o Excel.')
    run(
      () => importEvents(file, { ...importOpts, stationId: importOpts.stationId || undefined }),
      (r) => (importOpts.dryRun ? 'Revisión lista. Aún no se guardó nada.' : `Importado: ${r.inserted ?? r.count ?? 0} eventos.`)
    )
  }

  return (
    <div className="page wide">
      <h1>Lluvia y estaciones</h1>
      <p className="page-sub">Registra estaciones, importa lluvia y revisa los eventos.</p>

      {message && <p className="ok">{message}</p>}
      {error && <p className="error">{error}</p>}

      <div className="two-col">
        <section className="box">
          <h2>1. Nueva estación</h2>
          <form onSubmit={handleCreateStation}>
            <div className="form-grid">
              <label className="field">Clave<input required value={station.code} onChange={(e) => setStation({ ...station, code: e.target.value })} /></label>
              <label className="field">Nombre<input required value={station.name} onChange={(e) => setStation({ ...station, name: e.target.value })} /></label>
              <label className="field">Longitud<input required type="number" step="any" value={station.lng} onChange={(e) => setStation({ ...station, lng: e.target.value })} /></label>
              <label className="field">Latitud<input required type="number" step="any" value={station.lat} onChange={(e) => setStation({ ...station, lat: e.target.value })} /></label>
              <label className="field">Estado<input value={station.state} onChange={(e) => setStation({ ...station, state: e.target.value })} /></label>
              <label className="field">
                Fuente
                <select value={station.source} onChange={(e) => setStation({ ...station, source: e.target.value })}>
                  <option value="manual">Manual</option>
                  <option value="smn">SMN</option>
                  <option value="other">Otra</option>
                </select>
              </label>
            </div>
            <div className="form-actions">
              <button type="submit" className="primary" disabled={busy}>Guardar estación</button>
            </div>
          </form>
        </section>

        <section className="box">
          <h2>2. Importar lluvia</h2>
          <form onSubmit={handleImport}>
            <div className="form-grid">
              <label className="field">
                Archivo (CSV o Excel)
                <input type="file" accept=".csv,.xlsx" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
              </label>
              <label className="field">
                Estación
                <select value={importOpts.stationId} onChange={(e) => setImportOpts({ ...importOpts, stationId: e.target.value })}>
                  <option value="">Usar la columna station_code</option>
                  {(stations.data ?? []).map((s) => <option key={s.id} value={s.id}>{s.code} · {s.name}</option>)}
                </select>
              </label>
              <label className="field">
                Tipo de dato
                <select value={importOpts.source} onChange={(e) => setImportOpts({ ...importOpts, source: e.target.value })}>
                  <option value="measured">Medido</option>
                  <option value="estimated">Estimado</option>
                </select>
              </label>
              <label className="field field-check">
                <input type="checkbox" checked={importOpts.dryRun} onChange={(e) => setImportOpts({ ...importOpts, dryRun: e.target.checked })} />
                Solo revisar, no guardar
              </label>
            </div>
            <div className="form-actions">
              <button type="submit" className="primary" disabled={busy}>{importOpts.dryRun ? 'Revisar archivo' : 'Importar'}</button>
            </div>
          </form>
        </section>
      </div>

      <section className="box">
        <h2>Estaciones registradas</h2>
        {stations.loading && <p>Cargando estaciones…</p>}
        {stations.error && <p className="error">{errorMessage(stations.error)}</p>}
        {stations.data && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Clave</th><th>Nombre</th><th>Estado</th><th>Fuente</th></tr></thead>
              <tbody>
                {stations.data.map((s) => (
                  <tr key={s.id}>
                    <td>{s.code}</td><td>{s.name}</td><td>{s.state ?? ''}</td><td>{s.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <form className="sync-row" onSubmit={handleSync}>
          <p>Trae estaciones del Servicio Meteorológico Nacional (SMN). Escribe sus claves separadas por coma.</p>
          <div className="form-grid">
            <label className="field">
              Claves del SMN
              <input value={codes} onChange={(e) => setCodes(e.target.value)} placeholder="7202, 7203" />
            </label>
          </div>
          <div className="form-actions">
            <button type="submit" className="outline" disabled={busy}>Sincronizar con SMN</button>
          </div>
        </form>
      </section>

      <section className="box">
        <h2>Eventos recientes</h2>
        {events.loading && <p>Cargando eventos…</p>}
        {events.error && <p className="error">{errorMessage(events.error)}</p>}
        {events.data && (
          <div className="table-wrap">
            <table className="table">
              <thead><tr><th>Inicio</th><th>Fin</th><th>Lluvia (mm)</th><th>Tipo</th></tr></thead>
              <tbody>
                {events.data.map((e) => (
                  <tr key={e.id}><td>{e.start}</td><td>{e.end}</td><td>{e.totalMm}</td><td>{e.source}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
