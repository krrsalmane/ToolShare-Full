import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import api, { getErrorMessage } from '../services/api'

function SetupPage() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '', confirmation: '' })
  const [formError, setFormError] = useState('')
  const status = useQuery({
    queryKey: ['installation-status'],
    queryFn: async () => (await api.get('/installation/status')).data,
  })
  const install = useMutation({
    mutationFn: (body) => api.post('/installation', body),
    onSuccess: () => navigate('/login?setup=done', { replace: true }),
  })

  function submit(event) {
    event.preventDefault()
    setFormError('')
    if (form.motDePasse !== form.confirmation) {
      setFormError('Les mots de passe ne correspondent pas.')
      return
    }
    install.mutate({ nom: form.nom, email: form.email, motDePasse: form.motDePasse })
  }

  return (
    <div className="login-page">
      <header className="top-bar">
        <Link className="brand" to="/login"><span className="brand-icon">↗</span>ToolShare</Link>
      </header>
      <main className="login-main">
        <section className="login-card">
          {status.isLoading ? <p>Vérification de l’installation…</p> : status.isError ? (
            <p className="error-message">{getErrorMessage(status.error)}</p>
          ) : status.data.installed ? (
            <>
              <h1>Application déjà configurée</h1>
              <p className="login-subtitle">Un compte administrateur existe déjà.</p>
              <Link className="primary-button detail-link" to="/login">Aller à la connexion</Link>
            </>
          ) : (
            <>
              <h1>Créer le compte administrateur</h1>
              <p className="login-subtitle">Cette étape initialise votre espace ToolShare.</p>
              <form onSubmit={submit}>
                <label htmlFor="setup-name">Nom</label>
                <input id="setup-name" value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required />
                <label htmlFor="setup-email">Adresse e-mail</label>
                <input id="setup-email" type="email" autoComplete="email" value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                <label htmlFor="setup-password">Mot de passe (8 caractères minimum)</label>
                <input id="setup-password" type="password" minLength={8} autoComplete="new-password"
                  value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required />
                <label htmlFor="setup-confirm">Confirmer le mot de passe</label>
                <input id="setup-confirm" type="password" minLength={8} autoComplete="new-password"
                  value={form.confirmation} onChange={(e) => setForm({ ...form, confirmation: e.target.value })} required />
                {(formError || install.error) && <p className="error-message" role="alert">{formError || getErrorMessage(install.error)}</p>}
                <button className="login-button" type="submit" disabled={install.isPending}>
                  {install.isPending ? 'Création…' : 'Créer mon compte admin'}
                </button>
              </form>
              <p className="signup-note"><Link to="/login">Retour à la connexion</Link></p>
            </>
          )}
        </section>
      </main>
    </div>
  )
}

export default SetupPage
