import { useState } from 'react'

export default function PasswordField({ label = 'Contraseña', hint, ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <label className="field">
      <span>{label}</span>
      <div className="password-box">
        <input type={visible ? 'text' : 'password'} required {...props} />
        <button type="button" className="toggle-pass" onClick={() => setVisible((v) => !v)}>
          {visible ? 'Ocultar' : 'Mostrar'}
        </button>
      </div>
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}