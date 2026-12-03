import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { createTool, getCatalogTools, getTool, getTools, runToolAction, updateTool } from '../../services/toolService'

export const toolsQueryKey = ['tools']

export function useTools(params = {}, options = {}) {
  return useQuery({ queryKey: ['tools', 'manager', params], queryFn: () => getTools(params), ...options })
}

export function useCatalogTools(storeId, options = {}) {
  return useQuery({ queryKey: ['catalog', storeId], queryFn: () => getCatalogTools(storeId), enabled: Boolean(storeId), ...options })
}

export function useTool(id, options = {}) {
  return useQuery({ queryKey: ['tool', id], queryFn: () => getTool(id), enabled: Boolean(id), ...options })
}

export function useToolMutations({ onCreated, onUpdated } = {}) {
  const client = useQueryClient()
  const invalidate = () => {
    client.invalidateQueries({ queryKey: toolsQueryKey })
    client.invalidateQueries({ queryKey: ['tool'] })
    client.invalidateQueries({ queryKey: ['catalog'] })
  }
  const create = useMutation({ mutationFn: createTool, onSuccess: () => { onCreated?.(); invalidate() } })
  const action = useMutation({ mutationFn: runToolAction, onSuccess: invalidate })
  const update = useMutation({ mutationFn: updateTool, onSuccess: () => { onUpdated?.(); invalidate() } })
  return { create, action, update }
}
