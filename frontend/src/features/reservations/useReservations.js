import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelReservation, checkAvailability, createReservation, getMyReservations, getReservations, updateReservation } from '../../services/reservationService'

export const myReservationsQueryKey = ['my-reservations']
export const reservationsQueryKey = ['reservations']

export function useMyReservations(options = {}) {
  return useQuery({ queryKey: myReservationsQueryKey, queryFn: getMyReservations, ...options })
}

export function useReservations(storeId, options = {}) {
  return useQuery({ queryKey: [...reservationsQueryKey, storeId || 'manager'], queryFn: () => getReservations(storeId), ...options })
}

export function useAvailability(params, enabled) {
  return useQuery({ queryKey: ['availability', ...Object.values(params)], queryFn: () => checkAvailability(params), enabled, retry: false })
}

export function useReservationMutations() {
  const client = useQueryClient()
  const cancel = useMutation({ mutationFn: cancelReservation, onSuccess: () => client.invalidateQueries({ queryKey: myReservationsQueryKey }) })
  const create = useMutation({ mutationFn: createReservation, onSuccess: () => {
    client.invalidateQueries({ queryKey: myReservationsQueryKey })
    client.invalidateQueries({ queryKey: ['catalog'] })
  } })
  const action = useMutation({ mutationFn: updateReservation, onSuccess: () => {
    client.invalidateQueries({ queryKey: reservationsQueryKey })
    client.invalidateQueries({ queryKey: ['movements'] })
  } })
  return { cancel, create, action }
}
