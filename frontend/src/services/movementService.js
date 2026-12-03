import api from './api'

export async function getMovements(lateOnly = false, storeId = '') {
  const params = storeId ? { magasin: storeId } : undefined
  const endpoint = lateOnly ? '/mouvements/retards' : '/mouvements'
  const { data } = params ? await api.get(endpoint, { params }) : await api.get(endpoint)
  return lateOnly ? data.emprunts : data.mouvements
}
