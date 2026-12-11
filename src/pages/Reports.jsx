import { useParams } from 'react-router-dom'
import ParcelShell from '@/components/ui/ParcelShell'
import ReportPreview from '@/components/reports/ReportPreview'
import useAsync from '@/hooks/useAsync'
import useParcel from '@/hooks/useParcel'
import { listSimulations, compareScenarios } from '@/api/simulations'

const SCENARIOS = [
  { label: 'Baja', intensityMmH: 20 },
  { label: 'Media', intensityMmH: 50 },
  { label: 'Alta', intensityMmH: 90 },
]

export default function Reports() {
  const { id } = useParams()
  const { data, loading, error } = useParcel(id)
  const sims = useAsync(() => listSimulations(id), [id])
  const scenarios = useAsync(
    () => (data ? compareScenarios(id, SCENARIOS.map((s) => ({ ...s, durationMin: data.inputs.rainfall.durationMin }))) : null),
    [id, data]
  )

  return (
    <ParcelShell
      parcelId={id}
      loading={loading}
      error={error}
      title="Reporte"
      subtitle={data?.parcel.name}
      panel={
        <>
          <button type="button" className="primary" onClick={() => window.print()}>
            Imprimir / guardar PDF
          </button>
          <small className="muted">
            Esta es la vista previa. En el diálogo de impresión elige “Guardar como PDF”. Los reportes oficiales en PDF y Excel los genera el servidor.
          </small>
        </>
      }
    >
      <div className="page">
        {data && <ReportPreview parcel={data.parcel} inputs={data.inputs} simulation={sims.data?.[0] ?? null} scenarios={scenarios.data} />}
      </div>
    </ParcelShell>
  )
}
