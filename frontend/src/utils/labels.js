const RESERVATION_STATUS = {
  CONFIRMEE: { label: 'Confirmée', badgeClass: 'badge green' },
  EN_COURS: { label: 'En cours', badgeClass: 'badge amber' },
  TERMINEE: { label: 'Terminée', badgeClass: 'badge gray' },
  ANNULEE: { label: 'Annulée', badgeClass: 'badge red' },
}

const TOOL_CONDITION = {
  BON: { label: 'Bon état', badgeClass: 'badge green' },
  ENDOMMAGE: { label: 'Endommagé', badgeClass: 'badge red' },
}

const ROLE_LABELS = {
  ADMIN: 'Administrateur',
  GESTIONNAIRE: 'Manager',
  UTILISATEUR: 'Client',
}

export function getReservationStatusMeta(status) {
  return RESERVATION_STATUS[status] || { label: status, badgeClass: 'badge gray' }
}

export function getConditionMeta(condition) {
  return TOOL_CONDITION[condition] || null
}

export function getRoleLabel(role) {
  return ROLE_LABELS[role] || role
}
