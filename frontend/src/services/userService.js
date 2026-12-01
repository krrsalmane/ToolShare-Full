import api from './api'

export async function getUsers() { return (await api.get('/users')).data.users }
export function createUser(body) { return api.post('/users', body) }
export function setUserActive({ id, active }) { return api.patch(`/users/${id}/${active ? 'desactiver' : 'activer'}`) }
export function assignManagerStore({ id, magasin }) { return api.patch(`/admin/gestionnaires/${id}/magasin`, { magasin }) }
