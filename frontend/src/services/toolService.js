import api from './api'

function cleanParams(params = {}) {
  return Object.fromEntries(Object.entries(params).filter(([, value]) => value !== '' && value !== undefined && value !== null))
}

export async function getTools(params = {}) {
  const cleaned = cleanParams(params)
  const response = Object.keys(cleaned).length
    ? await api.get('/materiels', { params: cleaned })
    : await api.get('/materiels')
  return response.data
}

export async function getCatalogTools(storeId) {
  return (await api.get('/materiels', { params: { magasin: storeId, limit: 100 } })).data.materiels
}

export async function getTool(id) {
  return (await api.get(`/materiels/${id}`)).data.materiel
}

export function createTool(body) { return api.post('/materiels', body) }
export function updateTool({ id, body }) { return api.patch(`/materiels/${id}`, body) }
export function runToolAction({ id, action }) { return api.patch(`/materiels/${id}/${action}`) }
