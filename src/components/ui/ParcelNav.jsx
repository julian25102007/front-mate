import { NavLink } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'

export default function ParcelNav({ parcelId }) {
  const { can } = useAuth()
  const base = `/parcels/${parcelId}`
  const items = [
    [base, 'Terreno y datos', 'view', true],
    [`${base}/simulation`, 'Simulación', 'simulate'],
    [`${base}/risk`, 'Riesgo', 'view'],
    [`${base}/comparison`, 'Comparación', 'results:view'],
    [`${base}/periods`, 'Periodos', 'results:view'],
    [`${base}/thresholds`, 'Umbrales', 'simulate'],
    [`${base}/history`, 'Historial', 'view'],
    [`${base}/report`, 'Reporte', 'reports'],
  ]
  return (
    <nav className="parcel-nav">
      {items
        .filter(([, , perm]) => perm === 'view' || can(perm))
        .map(([to, label, , end]) => (
          <NavLink key={to} to={to} end={end}>
            {label}
          </NavLink>
        ))}
    </nav>
  )
}
