import api from './api'

export async function getStores() {
  return (await api.get('/magasins')).data.magasins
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
