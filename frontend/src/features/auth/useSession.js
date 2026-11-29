import { useContext } from 'react'
import SessionContext from './sessionContextValue'

export function useSession() {
  return useContext(SessionContext)
}
