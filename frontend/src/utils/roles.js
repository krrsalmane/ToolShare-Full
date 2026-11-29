export const ROLES = {
  ADMIN: 'ADMIN',
  GESTIONNAIRE: 'GESTIONNAIRE',
  UTILISATEUR: 'UTILISATEUR',
}

export function getHomePath(role) {
  if (role === ROLES.ADMIN) return '/stores'
  if (role === ROLES.GESTIONNAIRE) return '/tools'
  return '/catalog'
}
