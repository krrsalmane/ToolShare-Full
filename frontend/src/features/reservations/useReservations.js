import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelReservation, checkAvailability, createReservation, getMyReservations, getReservations, updateReservation } from '../../services/reservationService'

export const myReservationsQueryKey = ['my-reservations']
export const reservationsQueryKey = ['reservations']

export function useMyReservations(params = {}, options = {}) {
  const queryKey = Object.keys(params).length ? [...myReservationsQueryKey, params] : myReservationsQueryKey
  return useQuery({ queryKey, queryFn: () => getMyReservations(params), ...options })
}

export function useReservations(filters = {}, options = {}) {
  const keyPart = typeof filters === 'string' ? (filters || 'manager') : filters
  return useQuery({ queryKey: [...reservationsQueryKey, keyPart], queryFn: () => getReservations(filters), ...options })
}

export function useAvailability(params, enabled) {
  return useQuery({ queryKey: ['availability', ...Object.values(params)], queryFn: () => checkAvailability(params), enabled, retry: false })
}

export function useReservationMutations() {
  const client = useQueryClient()
  const cancel = useMutation({
    mutationFn: cancelReservation,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: myReservationsQueryKey })
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
  const create = useMutation({
    mutationFn: createReservation,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: myReservationsQueryKey })
      client.invalidateQueries({ queryKey: ['catalog'] })
      client.invalidateQueries({ queryKey: ['availability'] })
    },
  })
  const action = useMutation({
    mutationFn: updateReservation,
    onSuccess: () => {
      client.invalidateQueries({ queryKey: reservationsQueryKey })
      client.invalidateQueries({ queryKey: ['movements'] })
      client.invalidateQueries({ queryKey: ['tools'] })
      client.invalidateQueries({ queryKey: ['tool'] })
      client.invalidateQueries({ queryKey: ['catalog'] })
    },
  })
  return { cancel, create, action }
}
