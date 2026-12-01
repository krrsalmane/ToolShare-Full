import { useQuery } from '@tanstack/react-query'
import { getMovements } from '../../services/movementService'

export function useMovements(lateOnly, options = {}) {
  return useQuery({ queryKey: ['movements', lateOnly], queryFn: () => getMovements(lateOnly), ...options })
}
