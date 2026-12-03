import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { assignManagerStore, createUser, getUsers, setUserActive, updateUser } from '../../services/userService'

export function useUsers(params = {}, options = {}) {
  const queryKey = Object.keys(params).length ? ['users', params] : ['users']
  return useQuery({ queryKey, queryFn: () => getUsers(params), ...options })
}

export function useUserMutations({ onCreated, onUpdated } = {}) {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: ['users'] })
  return {
    create: useMutation({ mutationFn: createUser, onSuccess: () => { onCreated?.(); refresh() } }),
    update: useMutation({ mutationFn: updateUser, onSuccess: () => { onUpdated?.(); refresh() } }),
    toggle: useMutation({ mutationFn: setUserActive, onSuccess: refresh }),
    assignStore: useMutation({ mutationFn: assignManagerStore, onSuccess: refresh }),
  }
}
