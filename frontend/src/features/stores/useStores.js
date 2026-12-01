import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { changeStore, createStore, getStores, updateStore } from '../../services/storeService'

export const storesQueryKey = ['stores']

export function useStores(options = {}) {
  return useQuery({ queryKey: storesQueryKey, queryFn: getStores, ...options })
}

export function useStoreMutations({ onCreated } = {}) {
  const client = useQueryClient()
  const invalidate = () => client.invalidateQueries({ queryKey: storesQueryKey })
  const create = useMutation({ mutationFn: createStore, onSuccess: () => { onCreated?.(); invalidate() } })
  const change = useMutation({ mutationFn: changeStore, onSuccess: invalidate })
  const update = useMutation({ mutationFn: updateStore, onSuccess: invalidate })
  return { create, change, update }
}
