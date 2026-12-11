export const ROLES = {
  admin: 'Administrador',
  technician: 'Técnico agrícola',
  analyst: 'Analista hidrológico',
  producer: 'Productor',
  viewer: 'Usuario de consulta',
}

// Acciones que requieren permiso. Ver mapas y resultados es libre para todos los roles.
const PERMISSIONS = {
  admin: ['parcel:write', 'inputs:write', 'simulate'],
  technician: ['parcel:write', 'inputs:write', 'simulate'],
  analyst: ['simulate'],
  producer: ['parcel:write', 'inputs:write'],
  viewer: [],
}

export const can = (role, action) => PERMISSIONS[role]?.includes(action) ?? false
