import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ParcelShell from '@/components/ui/ParcelShell'
import useAsync from '@/hooks/useAsync'
import useParcel from '@/hooks/useParcel'
import { getThresholds, saveThresholds } from '@/api/parcelExtras'
import { errorMessage } from '@/utils/errors'

const LABELS = {
  slopeDeg: 'Pendiente (grados)',
  flowAccumulationHa: 'Acumulación de flujo (ha)',
  relativeHeightM: 'Altura relativa (m)',
}

// Umbrales de susceptibilidad configurables (RF-08.6).
export default function ParcelThresholds() {
  const { id } = useParams()
  const { data, loading, error } = useParcel(id)
  const settings = useAsync(() => getThresholds(id), [id])
  const [form, setForm] = useState(null)
  const [message, setMessage] = useState(null)
  const [saveError, setSaveError] = useState(null)

  useEffect(() => {
    if (settings.data) setForm(structuredClone(settings.data.thresholds))
  }, [settings.data])

  const setValue = (key, level, value) =>
    setForm((f) => ({ ...f, [key]: { ...f[key], [level]: Number(value) } }))

  const handleSave = async (e) => {
    e.preventDefault()
    setMessage(null)
    setSaveError(null)
    try {
      const saved = await saveThresholds(id, form)
      setForm(structuredClone(saved.thresholds))
      setMessage('Umbrales guardados.')
    } catch (err) {
      setSaveError(errorMessage(err))
    }
  }

  return (
    <ParcelShell parcelId={id} loading={loading} error={error} title="Umbrales de susceptibilidad" subtitle={data?.parcel.name}>
      <div className="page">
        {settings.loading && <p>Cargando umbrales…</p>}
        {settings.error && <p className="error">No se pudieron cargar los umbrales.</p>}
        {form && (
          <form className="card" onSubmit={handleSave}>
            <p className="muted">
              Origen: {settings.data.scope === 'parcel' ? 'esta parcela' : settings.data.scope === 'user' ? 'tus valores generales' : 'valores por defecto'}.
              Medio y alto se usan para clasificar las zonas en el mapa de riesgo.
            </p>
            {Object.keys(LABELS).map((key) => (
              <fieldset key={key}>
                <legend>{LABELS[key]}</legend>
                <label>Medio
                  <input type="number" step="any" value={form[key].medium} onChange={(e) => setValue(key, 'medium', e.target.value)} />
                </label>
                <label>Alto
                  <input type="number" step="any" value={form[key].high} onChange={(e) => setValue(key, 'high', e.target.value)} />
                </label>
              </fieldset>
            ))}
            <label>Profundidad mínima de depresión (m)
              <input type="number" step="any" value={form.depressionDepthM} onChange={(e) => setForm({ ...form, depressionDepthM: Number(e.target.value) })} />
            </label>
            <button type="submit" className="primary">Guardar umbrales</button>
            {message && <p className="success">{message}</p>}
            {saveError && <p className="error">{saveError}</p>}
          </form>
        )}
      </div>
    </ParcelShell>
  )
}
