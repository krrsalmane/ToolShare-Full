import api from './api'

function cleanParams(params = {}) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null))
}

export async function getMyReservations(params = {}) {
  const cleaned = cleanParams({ limit: 100, ...params })
  return (await api.get('/reservations/mes-reservations', { params: cleaned })).data
}

export async function getReservations(filters = {}) {
  const params = typeof filters === 'string' ? (filters ? { magasin: filters } : {}) : cleanParams(filters)
  return (await api.get('/reservations', { params })).data
}

export async function checkAvailability({ storeId, toolId, dateDebut, dureeHeures }) {
  return (await api.get('/reservations/disponibilite', { params: { magasin: storeId, materiel: toolId, dateDebut, dureeHeures } })).data
}

export function createReservation(body) { return api.post('/reservations', body) }
export function cancelReservation(id) { return api.patch(`/reservations/${id}/annuler`) }
export function updateReservation({ id, action, etatConstate }) {
  return api.patch(`/reservations/${id}/${action}`, etatConstate ? { etatConstate } : {})
}
