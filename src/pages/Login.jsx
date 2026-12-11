import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { DEMO_USERS } from '@/mocks/mockAuth'
import { USE_MOCKS } from '@/config'
import { ROLES } from '@/utils/roles'
import AuthShell from '@/components/ui/AuthShell'
import PasswordField from '@/components/ui/PasswordField'

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(email, password)
      navigate('/')
    } catch {
      setError('Correo o contraseña incorrectos.')
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Iniciar sesión" subtitle="Qué gusto verte de nuevo">
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Correo</span>
          <input type="email" required autoComplete="email" placeholder="tu@correo.com" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <PasswordField autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="primary big" disabled={loading}>
          {loading ? 'Entrando…' : 'Entrar →'}
        </button>
        <p className="auth-switch">
          ¿Eres nuevo? <Link to="/register">Crea tu cuenta</Link>
        </p>
      </form>

      {USE_MOCKS && (
        <div className="auth-demo">
          <small>Cuentas de demostración (clic para llenar):</small>
          <div className="chips">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                className="chip"
                onClick={() => {
                  setEmail(u.email)
                  setPassword(u.password)
                }}
              >
                {ROLES[u.role]}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthShell>
  )
}