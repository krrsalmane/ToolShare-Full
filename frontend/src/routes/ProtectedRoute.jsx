import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '../features/auth/useSession'

function ProtectedRoute({ roles }) {
  const { user, loading } = useSession()

  if (loading) return <div className="page-loading">Chargement de votre session…</div>
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />
  return <Outlet />
}

export default ProtectedRoute
