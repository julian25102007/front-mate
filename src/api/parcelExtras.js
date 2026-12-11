import client from './client'

// Historial de cambios de la parcela (RF-03.10).
export async function parcelHistory(parcelId) {
  const { data } = await client.get(`/parcels/${parcelId}/history`)
  return data
}

// Umbrales de susceptibilidad de la parcela (RF-08.6).
export async function getThresholds(parcelId) {
  const { data } = await client.get('/susceptibility/settings', { params: { parcelId } })
  return data
}

export async function saveThresholds(parcelId, thresholds) {
  const { data } = await client.put('/susceptibility/settings', thresholds, { params: { parcelId } })
  return data
}

// Compara dos periodos agrícolas (RF-09.9).
export async function comparePeriods(parcelId, { aStart, aEnd, bStart, bEnd, stationId }) {
  const { data } = await client.get(`/parcels/${parcelId}/compare-periods`, {
    params: { aStart, aEnd, bStart, bEnd, stationId: stationId || undefined },
  })
  return data
}
