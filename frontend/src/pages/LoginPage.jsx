import LoginForm from '../features/auth/LoginForm'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useSession } from '../features/auth/useSession'

function LoginPage() {
  const [searchParams] = useSearchParams()
  const { user, loading } = useSession()
  if (loading) return <div className="page-loading">Chargement de votre session…</div>
  if (user) return <Navigate to="/" replace />

  return (
    <div className="login-page">
      <header className="top-bar">
        <Link className="brand" to="/" aria-label="ToolShare accueil">
          <span className="brand-icon">↗</span>
          <span>ToolShare</span>
        </Link>
      </header>

      <main className="login-main">
        <section className="login-card">
          <h1>Connexion</h1>
          <p className="login-subtitle">Connectez-vous pour réserver votre matériel.</p>
          {searchParams.get('setup') === 'done' && <p className="success-message">Compte administrateur créé. Vous pouvez vous connecter.</p>}
          <LoginForm />
          <p className="signup-note">
            Pas encore de compte ? <span>Contactez votre gestionnaire.</span><br />
            <Link to="/setup">Première utilisation ? Créer le compte admin</Link>
          </p>
        </section>
      </main>
    </div>
  )
}

export default LoginPage
