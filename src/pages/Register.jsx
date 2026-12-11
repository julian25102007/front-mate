import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import AuthShell from '@/components/ui/AuthShell'
import PasswordField from '@/components/ui/PasswordField'

export default function Register() {
  const { user, register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (user) return <Navigate to="/" replace />

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres.')
      return
    }
    setLoading(true)
    setError('')
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      navigate('/')
    } catch (err) {
      const taken = err.code === 'EMAIL_TAKEN' || err.response?.status === 409
      setError(taken ? 'Ese correo ya está registrado. Inicia sesión.' : 'No se pudo crear la cuenta. Intenta de nuevo.')
      setLoading(false)
    }
  }

  return (
    <AuthShell title="Crear cuenta" subtitle="Solo necesitamos tu nombre, correo y contraseña">
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Nombre</span>
          <input type="text" required minLength={2} autoComplete="name" placeholder="Tu nombre" value={form.name} onChange={set('name')} />
        </label>
        <label className="field">
          <span>Correo</span>
          <input type="email" required autoComplete="email" placeholder="tu@correo.com" value={form.email} onChange={set('email')} />
        </label>
        <PasswordField autoComplete="new-password" minLength={8} hint="Mínimo 8 caracteres" value={form.password} onChange={set('password')} />
        {error && <p className="error">{error}</p>}
        <button type="submit" className="primary big" disabled={loading}>
          {loading ? 'Creando cuenta…' : 'Registrarme →'}
        </button>
        <p className="auth-switch">
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </AuthShell>
  )
}