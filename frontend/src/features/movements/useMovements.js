import { useQuery } from '@tanstack/react-query'
import { getMovements } from '../../services/movementService'

export function useMovements(lateOnly, storeId = '', options = {}) {
  return useQuery({
    queryKey: ['movements', lateOnly, storeId],
    queryFn: () => getMovements(lateOnly, storeId),
    ...options,
  })
}
