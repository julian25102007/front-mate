import { useMemo } from 'react'
import { Line } from '@react-three/drei'
import { toScene } from '@/utils/meshGeometry'

// Capas GeoJSON (líneas y puntos) sobre la malla 3D: rutas, cauces, convergencias, concentración y puntos
export default function Overlays3D({ mesh, dims, exaggeration, data, color }) {
  const items = useMemo(() => {
    const features = data.type === 'FeatureCollection' ? data.features : [data]
    return features.map((f) => {
      if (f.geometry.type === 'LineString') {
        return { kind: 'line', points: f.geometry.coordinates.map(([lng, lat]) => toScene(mesh, dims, exaggeration, lng, lat)) }
      }
      if (f.geometry.type === 'Point') {
        const [lng, lat] = f.geometry.coordinates
        return { kind: 'point', position: toScene(mesh, dims, exaggeration, lng, lat) }
      }
      return null
    }).filter(Boolean)
  }, [mesh, dims, exaggeration, data])

  return items.map((item, i) =>
    item.kind === 'line' ? (
      <Line key={i} points={item.points} color={color} lineWidth={2.5} />
    ) : (
      <mesh key={i} position={item.position}>
        <sphereGeometry args={[0.8, 12, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
    )
  )
}
