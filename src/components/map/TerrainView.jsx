import { useState } from 'react'
import MapView from './MapView'
import Legend from './Legend'
import Viewer3D from '@/components/viewer3d/Viewer3D'
import { downloadDataUrl } from '@/utils/geo'
import { exportImagePdf } from '@/utils/pdfExport'

/**
 * Vista 2D (MapLibre) o 3D (react-three-fiber) de una parcela.
 * children: controles adicionales superpuestos (selector de capa, etc.).
 */
export default function TerrainView({ parcel, mesh, meshError, raster, flowPaths, overlays = [], children, exportName = 'mapa' }) {
  const layers = [...(flowPaths ? [{ id: 'flow', data: flowPaths, color: '#0ea5e9' }] : []), ...overlays.filter((o) => o.data)]
  const [view, setView] = useState('2d')
  const [map, setMap] = useState(null)
  const [exaggeration, setExaggeration] = useState(2)

  // Obtiene la imagen de la vista actual (2D o 3D) y la entrega a quien la necesite
  const captureImage = (callback) => {
    if (view === '2d') {
      if (!map) return
      map.once('render', () => callback(map.getCanvas().toDataURL('image/png')))
      map.triggerRepaint()
    } else {
      const canvas = document.querySelector('.viewer3d canvas')
      if (canvas) callback(canvas.toDataURL('image/png'))
    }
  }

  const handleExport = () => captureImage((url) => downloadDataUrl(url, `${exportName}-${view}.png`))

  const handleExportPdf = () =>
    captureImage((url) =>
      exportImagePdf(url, {
        title: exportName.replace(/-/g, ' '),
        subtitle: `Vista ${view === '2d' ? 'en planta' : '3D'} · ${new Date().toLocaleDateString('es-MX')}`,
        filename: `${exportName}-${view}.pdf`,
      })
    )

  return (
    <div className="map-area">
      {view === '2d' ? (
        <MapView parcel={parcel} raster={raster} overlays={layers} onMapReady={setMap} />
      ) : mesh ? (
        <Viewer3D mesh={mesh} textureUrl={raster?.url} overlays={layers} exaggeration={exaggeration} />
      ) : (
        <p className="center-note">
          {meshError ? 'Este terreno aún no tiene relieve cargado. Pide a un técnico que lo prepare.' : 'Cargando malla…'}
        </p>
      )}

      <div className="map-toolbar no-print">
        <button type="button" className={view === '2d' ? 'active' : ''} onClick={() => setView('2d')}>
          2D
        </button>
        <button type="button" className={view === '3d' ? 'active' : ''} onClick={() => setView('3d')}>
          3D
        </button>
        <button type="button" onClick={handleExport}>
          Exportar PNG
        </button>
        <button type="button" onClick={handleExportPdf}>
          Exportar PDF
        </button>
        {view === '3d' && (
          <label className="inline">
            Exageración vertical ×{exaggeration}
            <input type="range" min="1" max="10" step="0.5" value={exaggeration} onChange={(e) => setExaggeration(Number(e.target.value))} />
          </label>
        )}
      </div>

      {children}
      {raster && <Legend raster={raster} />}
    </div>
  )
}
