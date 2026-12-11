// Controles de capa: selector de variable y casillas para mostrar u ocultar capas hidrológicas
export default function VariableSelector({ options, value, onChange, toggles = [], onToggle }) {
  return (
    <div className="map-controls">
      {options && (
        <label>
          Capa
          <select value={value} onChange={(e) => onChange(e.target.value)}>
            {options.map(([val, label]) => (
              <option key={val} value={val}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      {toggles.map((t) => (
        <label key={t.id} className="check">
          <input type="checkbox" checked={t.checked} onChange={(e) => onToggle(t.id, e.target.checked)} />
          {t.label}
        </label>
      ))}
    </div>
  )
}
