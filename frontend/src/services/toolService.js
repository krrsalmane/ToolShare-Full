import api from './api'

export async function getTools() {
  return (await api.get('/materiels')).data.materiels
}

export async function getCatalogTools(storeId) {
  return (await api.get('/materiels', { params: { magasin: storeId } })).data.materiels
}

export async function getTool(id) {
  return (await api.get(`/materiels/${id}`)).data.materiel
}

export function createTool(body) { return api.post('/materiels', body) }
export function updateTool({ id, body }) { return api.patch(`/materiels/${id}`, body) }
export function runToolAction({ id, action }) { return api.patch(`/materiels/${id}/${action}`) }
