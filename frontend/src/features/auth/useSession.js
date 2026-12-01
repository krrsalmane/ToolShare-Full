import { useContext } from 'react'
import SessionContext from './authContext'

export function useSession() {
  const session = useContext(SessionContext)
  if (!session) {
    throw new Error('useSession must be used within a SessionProvider.')
  }
  return session
}
