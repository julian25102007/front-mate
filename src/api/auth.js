import client from './client'
import { USE_MOCKS } from '@/config'
import * as mockAuth from '@/mocks/mockAuth'

// Devuelve { token, user: { id, name, email, role } }
export async function login(email, password) {
  if (USE_MOCKS) return mockAuth.login(email, password)
  const { data } = await client.post('/auth/login', { email, password })
  return data
}

// payload: { name, email, password }. El backend responde 409 si el correo ya existe.
export async function register(payload) {
  if (USE_MOCKS) return mockAuth.register(payload)
  const { data } = await client.post('/auth/register', payload)
  return data
}