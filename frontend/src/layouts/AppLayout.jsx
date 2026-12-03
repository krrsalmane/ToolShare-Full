import { Link, NavLink, Outlet } from 'react-router-dom'
import { useSession } from '../features/auth/useSession'
import { ROLES } from '../utils/roles'

const linksByRole = {
  [ROLES.ADMIN]: [
    ['/stores', 'Magasins'], ['/users', 'Utilisateurs'], ['/admin/tools', 'Matériel'],
    ['/admin/reservations', 'Réservations'], ['/admin/movements', 'Mouvements'],
  ],
  [ROLES.GESTIONNAIRE]: [
    ['/tools', 'Matériel'], ['/manager/reservations', 'Réservations'],
    ['/manager/movements', 'Mouvements'], ['/clients', 'Clients'],
  ],
  [ROLES.UTILISATEUR]: [
    ['/catalog', 'Réserver'], ['/my-reservations', 'Mes réservations'], ['/my-loans', 'Mes emprunts'],
  ],
}

function AppLayout() {
  const { user, logout } = useSession()

  return (
    <div className="app-shell">
      <header className="app-top-bar">
        <div className="app-nav">
          <Link className="brand" to="/">
            <span className="brand-icon">↗</span>ToolShare
          </Link>
          <nav className="top-nav-links">
            {(linksByRole[user.role] || []).map(([to, label]) => (
              <NavLink key={to} to={to} className={({ isActive }) => isActive ? 'top-nav-link active' : 'top-nav-link'}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="top-nav-user">
            <NavLink to="/profile" className={({ isActive }) => isActive ? 'top-nav-profile active' : 'top-nav-profile'} title="Mon profil">
              <span>{user.nom}</span>
              <span className="user-avatar" aria-hidden="true">{user.nom?.charAt(0)?.toUpperCase() || 'U'}</span>
            </NavLink>
            <button className="logout-button" onClick={logout}>Quitter</button>
          </div>
        </div>
      </header>
      <main className="main-content"><Outlet /></main>
    </div>
  )
}

export default AppLayout
