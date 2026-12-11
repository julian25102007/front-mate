import client from './client'

// Cauces, convergencias y puntos de concentración (RF-05.6 a RF-05.8)
export async function getChannels(parcelId) {
  const { data } = await client.get(`/parcels/${parcelId}/channels`)
  return data
}

export async function getConvergence(parcelId) {
  const { data } = await client.get(`/parcels/${parcelId}/convergence`)
  return data
}

export async function getConcentrationPoints(parcelId) {
  const { data } = await client.get(`/parcels/${parcelId}/concentration-points`)
  return data
}

// Puntos de medición de la parcela (RF-01.4)
export async function listPoints(parcelId) {
  const { data } = await client.get('/points', { params: { parcelId } })
  return data
}
