import { Link, NavLink, Outlet } from 'react-router-dom'
import { useSession } from '../features/auth/useSession'
import { ROLES } from '../utils/roles'

const linksByRole = {
  [ROLES.ADMIN]: [
    ['/stores', 'Magasins'], ['/users', 'Utilisateurs'],
    ['/admin/reservations', 'Réservations'], ['/admin/movements', 'Mouvements'],
  ],
  [ROLES.GESTIONNAIRE]: [
    ['/tools', 'Matériel'], ['/manager/reservations', 'Réservations'],
    ['/manager/movements', 'Mouvements'],
  ],
  [ROLES.UTILISATEUR]: [['/catalog', 'Catalogue'], ['/my-reservations', 'Mes réservations']],
}

function AppLayout() {
  const { user, logout } = useSession()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" to="/"><span className="brand-icon">↗</span>ToolShare</Link>
        <p className="sidebar-label">ESPACE {user.role}</p>
        <nav className="side-nav">
          {(linksByRole[user.role] || []).map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-user">
          <strong>{user.nom}</strong>
          <span>{user.email}</span>
          <button className="logout-button" onClick={logout}>Se déconnecter</button>
        </div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  )
}

export default AppLayout
