import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useSession } from './useSession'
import { getErrorMessage } from '../../services/api'
import { getHomePath } from '../../utils/roles'

function LoginForm() {
  const navigate = useNavigate()
  const { login } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const user = await login(email, password, rememberMe)
      navigate(getHomePath(user.role), { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Adresse e-mail</label>
      <input id="email" type="email" placeholder="vous@exemple.com" value={email}
        onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />

      <label htmlFor="password">Mot de passe</label>
      <div className="password-field">
        <input id="password" type={showPassword ? 'text' : 'password'}
          placeholder="Saisissez votre mot de passe" value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password" required />
        <button className="show-password" type="button"
          onClick={() => setShowPassword(!showPassword)}>
          {showPassword ? 'Masquer' : 'Afficher'}
        </button>
      </div>

      <div className="form-options">
        <label className="remember-option">
          <input type="checkbox" checked={rememberMe}
            onChange={(event) => setRememberMe(event.target.checked)} />
          Se souvenir de moi
        </label>
        <span className="muted-link">Mot de passe oublié ?</span>
      </div>
      {error && <p className="error-message" role="alert">{error}</p>}
      <button className="login-button" type="submit" disabled={loading}>
        {loading ? 'Connexion…' : 'Se connecter'}
      </button>
    </form>
  )
}

export default LoginForm
