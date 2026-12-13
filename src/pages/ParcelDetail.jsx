import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import ParcelShell from '@/components/ui/ParcelShell'
import TerrainView from '@/components/map/TerrainView'
import VariableSelector from '@/components/map/VariableSelector'
import SoilForm from '@/components/forms/SoilForm'
import LandCoverForm from '@/components/forms/LandCoverForm'
import RainfallForm from '@/components/forms/RainfallForm'
import useAsync from '@/hooks/useAsync'
import useParcel from '@/hooks/useParcel'
import useMesh from '@/hooks/useMesh'
import { useAuth } from '@/context/AuthContext'
import { getTerrainRaster, getFlowPaths } from '@/api/results'
import { getChannels, getConvergence, getConcentrationPoints, listPoints, fetchDem } from '@/api/terrainExtras'
import { errorMessage } from '@/utils/errors'
import { getJob } from '@/api/jobs'
import { saveSoil } from '@/api/soil'
import { saveLandCover } from '@/api/landCover'
import { saveRainfall } from '@/api/rainfall'
import { formatArea } from '@/utils/geo'

const LAYER_OPTIONS = [
  ['none', 'Sin capa'],
  ['elevation', 'Elevación'],
  ['slope', 'Pendiente'],
]

export default function ParcelDetail() {
  const { id } = useParams()
  const { can } = useAuth()
  const { data, loading, error } = useParcel(id)
  const [demVersion, setDemVersion] = useState(0)
  const mesh = useMesh(id, demVersion)
  const [inputs, setInputs] = useState(null)
  const [tab, setTab] = useState('terrain')
  const [demState, setDemState] = useState({ busy: false, msg: null, error: null })
  const [variable, setVariable] = useState('elevation')
  // Revisa el trabajo del relieve cada 3 s hasta que termine, y luego recarga el mapa.
  const waitForDem = async (jobId) => {
    for (let i = 0; i < 200; i++) {
      await new Promise((resolve) => setTimeout(resolve, 3000))
      const job = await getJob(jobId)
      if (job.status === 'succeeded') {
        setDemVersion((v) => v + 1)
        setDemState({ busy: false, msg: 'Relieve listo. El mapa ya se actualizó.', error: null })
        return
      }
      if (job.status === 'failed') {
        setDemState({ busy: false, msg: null, error: job.error || 'La descarga del relieve falló. Revisa la configuración del servidor.' })
        return
      }
      setDemState({ busy: true, msg: `Descargando relieve… ${job.progress ?? 0}%`, error: null })
    }
    setDemState({ busy: false, msg: 'La descarga tarda más de lo esperado. Vuelve a abrir la parcela en unos minutos.', error: null })
  }

  const [layers, setLayers] = useState({ flow: true, channels: false, convergence: false, concentration: false, points: false })

  const raster = useAsync(() => (variable === 'none' ? null : getTerrainRaster(id, variable)), [id, variable, demVersion])
  const flow = useAsync(() => getFlowPaths(id), [id, demVersion])
  // Las capas pesadas se piden solo cuando se activan (RF-05.6 a 5.8, RF-01.4)
  const channels = useAsync(() => (layers.channels ? getChannels(id) : null), [id, layers.channels])
  const convergence = useAsync(() => (layers.convergence ? getConvergence(id) : null), [id, layers.convergence])
  const concentration = useAsync(() => (layers.concentration ? getConcentrationPoints(id) : null), [id, layers.concentration])
  const points = useAsync(() => (layers.points ? listPoints(id) : null), [id, layers.points])
  const pointsGeojson = points.data && {
    type: 'FeatureCollection',
    features: points.data.filter((p) => p.lng != null && p.lat != null).map((p) => ({
      type: 'Feature',
      properties: { name: p.name },
      geometry: { type: 'Point', coordinates: [p.lng, p.lat] },
    })),
  }
  const overlays = [
    { id: 'channels', data: channels.data, color: '#1d4ed8' },
    { id: 'convergence', data: convergence.data, color: '#f59e0b' },
    { id: 'concentration', data: concentration.data, color: '#dc2626' },
    { id: 'points', data: pointsGeojson, color: '#16a34a' },
  ]
  const toggles = [
    { id: 'flow', label: 'Rutas de escurrimiento', checked: layers.flow },
    { id: 'channels', label: 'Cauces', checked: layers.channels },
    { id: 'convergence', label: 'Convergencias', checked: layers.convergence },
    { id: 'concentration', label: 'Puntos de concentración', checked: layers.concentration },
    { id: 'points', label: 'Puntos de medición', checked: layers.points },
  ]

  useEffect(() => {
    if (data) setInputs(data.inputs)
  }, [data])

  const saveSection = (section, api) => async (payload) => {
    const saved = await api(id, payload)
    setInputs((prev) => ({ ...prev, [section]: saved }))
  }

  const parcel = data?.parcel
  const editable = can('inputs:write')

  return (
    <ParcelShell
      parcelId={id}
      loading={loading}
      error={error}
      title={parcel?.name}
      panel={
        parcel && (
          <div className="info-box">
            <strong>Superficie</strong>
            <span>{formatArea(parcel.areaM2)}</span>
          </div>
        )
      }
    >
      <div className="tabs no-print">
        <button type="button" className={tab === 'terrain' ? 'active' : ''} onClick={() => setTab('terrain')}>
          Terreno 2D / 3D
        </button>
        <button type="button" className={tab === 'data' ? 'active' : ''} onClick={() => setTab('data')}>
          Datos de entrada
        </button>
      </div>

      {tab === 'terrain' && parcel && (
        <>
          {can('data:fetch') && (
            <div className="form-actions">
              <button
                type="button"
                className="outline"
                disabled={demState.busy}
                onClick={async () => {
                  setDemState({ busy: true, msg: null, error: null })
                  try {
                    const r = await fetchDem(id)
                    await waitForDem(r.jobId)
                  } catch (err) {
                    setDemState({ busy: false, msg: null, error: errorMessage(err) })
                  }
                }}
              >
                {demState.busy ? 'Pidiendo relieve…' : 'Descargar relieve'}
              </button>
              {demState.msg && <p className="ok">{demState.msg}</p>}
              {demState.error && <p className="error">{demState.error}</p>}
            </div>
          )}
        <TerrainView parcel={parcel} mesh={mesh.data} meshError={mesh.error} raster={raster.data} flowPaths={layers.flow ? flow.data : null} overlays={overlays} exportName={`terreno-${parcel.name}`}>
          <VariableSelector options={LAYER_OPTIONS} value={variable} onChange={setVariable} toggles={toggles} onToggle={(k, c) => setLayers((l) => ({ ...l, [k]: c }))} />
        </TerrainView>
        </>
      )}

      {tab === 'data' && inputs && (
        <div className="page">
          <div className="forms-grid">
            <SoilForm value={inputs.soil} disabled={!editable} onSave={saveSection('soil', saveSoil)} />
            <LandCoverForm value={inputs.landCover} soilGroup={inputs.soil.hydroGroup} disabled={!editable} onSave={saveSection('landCover', saveLandCover)} />
            <RainfallForm value={inputs.rainfall} disabled={!editable} onSave={saveSection('rainfall', saveRainfall)} />
          </div>
        </div>
      )}
    </ParcelShell>
  )
}
