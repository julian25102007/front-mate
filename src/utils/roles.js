export const ROLES = {
  admin: 'Administrador',
  technician: 'Técnico agrícola',
  analyst: 'Analista hidrológico',
  producer: 'Productor',
  viewer: 'Usuario de consulta',
}

// Espejo de los permisos del backend (app/security.py).
const PERMISSIONS = {
  admin: ['parcel:write', 'inputs:write', 'simulate', 'data:fetch', 'rain:write', 'reports', 'users:admin', 'audit:read', 'backups', 'results:view'],
  technician: ['parcel:write', 'inputs:write', 'simulate', 'data:fetch', 'rain:write', 'reports', 'results:view'],
  analyst: ['simulate', 'reports', 'data:fetch', 'results:view'],
  producer: ['parcel:write', 'inputs:write', 'reports', 'results:view'],
  viewer: ['reports', 'results:view'],
}

export const can = (role, action) => PERMISSIONS[role]?.includes(action) ?? false
