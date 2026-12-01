import api from './api'

export async function getMyReservations() {
  return (await api.get('/reservations/mes-reservations', { params: { limit: 100 } })).data.reservations
}

export async function getReservations(storeId) {
  return (await api.get('/reservations', { params: storeId ? { magasin: storeId } : {} })).data.reservations
}

export async function checkAvailability({ storeId, toolId, dateDebut, dureeHeures }) {
  return (await api.get('/reservations/disponibilite', { params: { magasin: storeId, materiel: toolId, dateDebut, dureeHeures } })).data
}

export function createReservation(body) { return api.post('/reservations', body) }
export function cancelReservation(id) { return api.patch(`/reservations/${id}/annuler`) }
export function updateReservation({ id, action, etatConstate }) {
  return api.patch(`/reservations/${id}/${action}`, etatConstate ? { etatConstate } : {})
}
