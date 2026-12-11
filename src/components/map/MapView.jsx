import { useEffect, useState } from 'react'
import BaseMap from './BaseMap'
import VectorLayer from './VectorLayer'
import RasterLayer from './RasterLayer'
import { getBounds } from '@/utils/geo'

// Mapa 2D de una parcela con raster y capas GeoJSON opcionales
export default function MapView({ parcel, raster, overlays = [], onMapReady }) {
  const [map, setMap] = useState(null)

  const handleReady = (m) => {
    setMap(m)
    onMapReady?.(m)
  }

  useEffect(() => {
    if (map && parcel) map.fitBounds(getBounds(parcel.geometry), { padding: 60, duration: 0 })
  }, [map, parcel])

  return (
    <>
      <BaseMap onMapReady={handleReady} />
      {raster && <RasterLayer map={map} url={raster.url} bounds={raster.bounds} />}
      {parcel && <VectorLayer map={map} id="parcel" data={parcel.geometry} fillOpacity={raster ? 0 : 0.2} />}
      {overlays.map((o) => (
        <VectorLayer key={o.id} map={map} id={o.id} data={o.data} color={o.color} lineWidth={2.5} />
      ))}
    </>
  )
}
