import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { assignManagerStore, createUser, getUsers, setUserActive } from '../../services/userService'

export function useUsers(options = {}) {
  return useQuery({ queryKey: ['users'], queryFn: getUsers, ...options })
}

export function useUserMutations({ onCreated } = {}) {
  const client = useQueryClient()
  const refresh = () => client.invalidateQueries({ queryKey: ['users'] })
  return {
    create: useMutation({ mutationFn: createUser, onSuccess: () => { onCreated?.(); refresh() } }),
    toggle: useMutation({ mutationFn: setUserActive, onSuccess: refresh }),
    assignStore: useMutation({ mutationFn: assignManagerStore, onSuccess: refresh }),
  }
}
