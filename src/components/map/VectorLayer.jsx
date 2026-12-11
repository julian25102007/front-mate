import { useEffect } from 'react'

/**
 * Pinta un GeoJSON (relleno + contorno) sobre un mapa MapLibre.
 * data: GeoJSON Feature, FeatureCollection o geometría.
 */
export default function VectorLayer({ map, id, data, color = '#2563eb', fillOpacity = 0.25, lineWidth = 2 }) {
  useEffect(() => {
    if (!map || !data) return undefined

    const fillId = `${id}-fill`
    const lineId = `${id}-line`
    const pointId = `${id}-point`

    map.addSource(id, { type: 'geojson', data })
    map.addLayer({ id: fillId, type: 'fill', source: id, filter: ['==', '$type', 'Polygon'], paint: { 'fill-color': color, 'fill-opacity': fillOpacity } })
    map.addLayer({ id: lineId, type: 'line', source: id, filter: ['!=', '$type', 'Point'], paint: { 'line-color': color, 'line-width': lineWidth } })
    map.addLayer({ id: pointId, type: 'circle', source: id, filter: ['==', '$type', 'Point'], paint: { 'circle-color': color, 'circle-radius': 5, 'circle-stroke-color': '#ffffff', 'circle-stroke-width': 1 } })

    return () => {
      try {
        if (map.getLayer(pointId)) map.removeLayer(pointId)
        if (map.getLayer(lineId)) map.removeLayer(lineId)
        if (map.getLayer(fillId)) map.removeLayer(fillId)
        if (map.getSource(id)) map.removeSource(id)
      } catch {
        // el mapa ya fue destruido
      }
    }
  }, [map, id, data, color, fillOpacity, lineWidth])

  return null
}
