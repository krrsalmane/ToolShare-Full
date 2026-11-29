import { Navigate } from 'react-router-dom'
import { useSession } from '../features/auth/useSession'
import { getHomePath } from '../utils/roles'

function DashboardPage() {
  const { user } = useSession()
  return <Navigate to={getHomePath(user.role)} replace />
}

export default DashboardPage
