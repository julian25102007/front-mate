import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listParcels, deleteParcel, importParcels } from '@/api/parcels'
import { useAuth } from '@/context/AuthContext'
import ParcelCard from '@/components/ui/ParcelCard'
import SiteFooter from '@/components/ui/SiteFooter'

export default function Parcels() {
  const { can } = useAuth()
  const [parcels, setParcels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    listParcels()
      .then(setParcels)
      .finally(() => setLoading(false))
  }, [])

  const [file, setFile] = useState(null)
  const [importing, setImporting] = useState(false)
  const [importResult, setImportResult] = useState(null)

  const handleImport = async (e) => {
    e.preventDefault()
    if (!file) return
    setImporting(true)
    setImportResult(null)
    try {
      const result = await importParcels(file)
      setImportResult({ created: result.created?.length ?? 0, errors: result.errors ?? [] })
      setParcels(await listParcels())
      setFile(null)
    } catch (err) {
      setImportResult({ created: 0, errors: [{ row: '-', message: err.response?.data?.detail ?? 'No se pudo importar el archivo.' }] })
    } finally {
      setImporting(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar esta parcela y sus simulaciones?')) return
    await deleteParcel(id)
    setParcels((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <div className="home">
      <div className="home-section">
        <p className="eyebrow">Parcelas</p>
        <div className="section-head">
          <h2>Todas las parcelas</h2>
          {can('parcel:write') && (
            <Link to="/parcels/new" className="button primary">
              Nueva parcela
            </Link>
          )}
        </div>

        {can('parcel:write') && (
          <form className="card" onSubmit={handleImport}>
            <p className="muted">Importa parcelas desde GeoJSON, Shapefile (.zip) o CSV con WKT o vértices.</p>
            <input type="file" accept=".geojson,.json,.zip,.csv" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
            <button type="submit" className="outline" disabled={!file || importing}>
              {importing ? 'Importando…' : 'Importar parcelas'}
            </button>
            {importResult && (
              <div>
                <p>Parcelas creadas: {importResult.created}</p>
                {importResult.errors.map((er, i) => (
                  <p key={i} className="error">Fila {er.row}: {er.message}</p>
                ))}
              </div>
            )}
          </form>
        )}

        {loading && <p>Cargando…</p>}
        {!loading && parcels.length === 0 && <p className="muted">Aún no hay parcelas.{can('parcel:write') ? ' Crea la primera.' : ''}</p>}

        <div className="parcel-grid">
          {parcels.map((p) => (
            <ParcelCard key={p.id} parcel={p} onDelete={can('parcel:write') ? handleDelete : undefined} />
          ))}
        </div>
      </div>
      <SiteFooter />
    </div>
  )
}
