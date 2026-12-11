import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { login as apiLogin, register as apiRegister } from '@/api/auth'
import { can as canRole } from '@/utils/roles'

const AuthContext = createContext(null)

function readUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser)

  const startSession = useCallback(({ token, user: sessionUser }) => {
    localStorage.setItem('token', token)
    localStorage.setItem('user', JSON.stringify(sessionUser))
    setUser(sessionUser)
  }, [])

  const login = useCallback(async (email, password) => startSession(await apiLogin(email, password)), [startSession])

  // payload: { name, email, password }. Al registrarse se inicia sesión automáticamente.
  const register = useCallback(async (payload) => startSession(await apiRegister(payload)), [startSession])

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  const can = useCallback((action) => canRole(user?.role, action), [user])

  const value = useMemo(() => ({ user, login, register, logout, can }), [user, login, register, logout, can])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return ctx
}