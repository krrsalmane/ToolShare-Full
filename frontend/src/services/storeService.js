import api from './api'

export async function getStores(params = {}) {
  const cleanParams = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined))
  const response = Object.keys(cleanParams).length
    ? await api.get('/magasins', { params: cleanParams })
    : await api.get('/magasins')
  return response.data.magasins
}

export async function getStore(id) {
  return (await api.get(`/magasins/${id}`)).data.magasin
}

export async function createStore(body) {
  return api.post('/magasins', body)
}

export async function changeStore({ id, action, body }) {
  return api.patch(`/magasins/${id}${action}`, body)
}

export async function updateStore({ id, body }) {
  return api.patch(`/magasins/${id}`, body)
}
