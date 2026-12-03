import api from './api'

export async function getUsers(params = {}) {
  const cleanParams = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '' && v !== undefined))
  const response = Object.keys(cleanParams).length
    ? await api.get('/users', { params: cleanParams })
    : await api.get('/users')
  return response.data.users
}

export function createUser(body) { return api.post('/users', body) }
export function updateUser({ id, body }) { return api.patch(`/users/${id}`, body) }
export function setUserActive({ id, active }) { return api.patch(`/users/${id}/${active ? 'desactiver' : 'activer'}`) }
export function assignManagerStore({ id, magasin }) { return api.patch(`/admin/gestionnaires/${id}/magasin`, { magasin }) }
