import api from './api'

export async function getMovements(lateOnly = false) {
  const { data } = await api.get(lateOnly ? '/mouvements/retards' : '/mouvements')
  return lateOnly ? data.emprunts : data.mouvements
}
