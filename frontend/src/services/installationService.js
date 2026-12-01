import api from './api'

export async function getInstallationStatus() { return (await api.get('/installation/status')).data }
export function installApplication(body) { return api.post('/installation', body) }
