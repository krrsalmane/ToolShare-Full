import api from './api'

export async function getCurrentUser() {
  return (await api.get('/auth/me')).data.user
}

export async function signIn(credentials) {
  return (await api.post('/auth/login', credentials)).data
}
