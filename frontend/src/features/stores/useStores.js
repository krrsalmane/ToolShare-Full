import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { changeStore, createStore, getStore, getStores, updateStore } from '../../services/storeService'

export const storesQueryKey = ['stores']

export function useStores(paramsOrOptions = {}, maybeOptions = {}) {
  const isOptionsOnly = 'enabled' in paramsOrOptions || 'select' in paramsOrOptions || Object.keys(paramsOrOptions).length === 0
  const params = isOptionsOnly ? {} : paramsOrOptions
  const options = isOptionsOnly ? paramsOrOptions : maybeOptions
  const queryKey = Object.keys(params).length ? [...storesQueryKey, params] : storesQueryKey
  return useQuery({ queryKey, queryFn: () => getStores(params), ...options })
}

export function useStore(id, options = {}) {
  return useQuery({ queryKey: ['store', id], queryFn: () => getStore(id), enabled: Boolean(id), ...options })
}

export function useStoreMutations({ onCreated, onUpdated } = {}) {
  const client = useQueryClient()
  const invalidate = () => {
    client.invalidateQueries({ queryKey: storesQueryKey })
    client.invalidateQueries({ queryKey: ['store'] })
  }
  const create = useMutation({ mutationFn: createStore, onSuccess: () => { onCreated?.(); invalidate() } })
  const change = useMutation({ mutationFn: changeStore, onSuccess: invalidate })
  const update = useMutation({
    mutationFn: updateStore,
    onSuccess: (_data, variables) => { onUpdated?.(variables); invalidate() },
  })
  return { create, change, update }
}
