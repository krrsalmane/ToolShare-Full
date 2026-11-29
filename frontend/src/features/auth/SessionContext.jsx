import { useCallback, useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import api from '../../services/api'
import SessionContext from './sessionContextValue'

export function SessionProvider({ children }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('toolshare-user') || sessionStorage.getItem('toolshare-user')
    return saved ? JSON.parse(saved) : null
  })
  const [loading, setLoading] = useState(Boolean(
    localStorage.getItem('toolshare-token') || sessionStorage.getItem('toolshare-token'),
  ))

  useEffect(() => {
    const token = localStorage.getItem('toolshare-token') || sessionStorage.getItem('toolshare-token')
    if (!token) return

    api.get('/auth/me')
      .then(({ data }) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    const clearUser = () => {
      queryClient.clear()
      setUser(null)
    }
    window.addEventListener('toolshare:unauthorized', clearUser)
    return () => window.removeEventListener('toolshare:unauthorized', clearUser)
  }, [queryClient])

  const login = useCallback(async (email, motDePasse, rememberMe) => {
    const { data } = await api.post('/auth/login', { email, motDePasse })
    const storage = rememberMe ? localStorage : sessionStorage
    const otherStorage = rememberMe ? sessionStorage : localStorage
    otherStorage.removeItem('toolshare-token')
    otherStorage.removeItem('toolshare-user')
    queryClient.clear()
    storage.setItem('toolshare-token', data.token)
    storage.setItem('toolshare-user', JSON.stringify(data.user))
    setUser(data.user)
    return data.user
  }, [queryClient])

  const logout = useCallback(() => {
    localStorage.removeItem('toolshare-token')
    localStorage.removeItem('toolshare-user')
    sessionStorage.removeItem('toolshare-token')
    sessionStorage.removeItem('toolshare-user')
    queryClient.clear()
    setUser(null)
  }, [queryClient])

  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout])
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

