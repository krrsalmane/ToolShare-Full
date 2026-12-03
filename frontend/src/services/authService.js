import api from './api'

export async function getCurrentUser() {
  return (await api.get('/auth/me')).data.user
}

export async function signIn(credentials) {
  return (await api.post('/auth/login', credentials)).data
}

export async function updateProfile(body) {
  return (await api.patch('/auth/me', body)).data.user
}

export async function changePassword(body) {
  return (await api.patch('/auth/me/mot-de-passe', body)).data
}
