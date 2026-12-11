// Autenticación simulada. Las cuentas registradas se guardan en localStorage.
// OJO: solo para desarrollo; el backend real debe guardar la contraseña con hash.
const USERS_KEY = 'mock_users'
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

// Rol que recibe quien se registra (en el backend real lo decide el servidor)
export const DEFAULT_REGISTER_ROLE = 'technician'

export const DEMO_USERS = [
  { id: '1', name: 'Ana Admin', email: 'admin@demo.mx', password: 'demo123', role: 'admin' },
  { id: '2', name: 'Tomás Técnico', email: 'tecnico@demo.mx', password: 'demo123', role: 'technician' },
  { id: '3', name: 'Hilda Hidróloga', email: 'analista@demo.mx', password: 'demo123', role: 'analyst' },
  { id: '4', name: 'Paco Productor', email: 'productor@demo.mx', password: 'demo123', role: 'producer' },
  { id: '5', name: 'Carla Consulta', email: 'consulta@demo.mx', password: 'demo123', role: 'viewer' },
]

function readRegistered() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? []
  } catch {
    return []
  }
}

const allUsers = () => [...DEMO_USERS, ...readRegistered()]
const publicUser = ({ password: _password, ...user }) => user
const session = (user) => ({ token: `mock-token-${user.id}`, user: publicUser(user) })

export async function login(email, password) {
  await delay()
  const normalized = email.trim().toLowerCase()
  const user = allUsers().find((u) => u.email === normalized && u.password === password)
  if (!user) throw new Error('Credenciales inválidas')
  return session(user)
}

export async function register({ name, email, password }) {
  await delay()
  const normalized = email.trim().toLowerCase()
  if (allUsers().some((u) => u.email === normalized)) {
    const error = new Error('Correo ya registrado')
    error.code = 'EMAIL_TAKEN'
    throw error
  }
  const user = { id: crypto.randomUUID(), name: name.trim(), email: normalized, password, role: DEFAULT_REGISTER_ROLE }
  try {
    localStorage.setItem(USERS_KEY, JSON.stringify([...readRegistered(), user]))
  } catch {
    // almacenamiento no disponible
  }
  return session(user)
}