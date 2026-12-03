import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { useSession } from '../features/auth/useSession'
import { changePassword, updateProfile } from '../services/authService'
import { getErrorMessage } from '../services/api'
import { getRoleLabel } from '../utils/labels'

function ProfilePage() {
  const { user, updateUser } = useSession()
  const [profileForm, setProfileForm] = useState({ nom: user?.nom || '', email: user?.email || '' })
  const [profileState, setProfileState] = useState({ loading: false, error: '', success: '' })

  const [passwordForm, setPasswordForm] = useState({ ancienMotDePasse: '', nouveauMotDePasse: '', confirmation: '' })
  const [passwordState, setPasswordState] = useState({ loading: false, error: '', success: '' })

  async function submitProfile(event) {
    event.preventDefault()
    setProfileState({ loading: true, error: '', success: '' })
    try {
      const updated = await updateProfile({ nom: profileForm.nom, email: profileForm.email })
      updateUser(updated)
      setProfileState({ loading: false, error: '', success: 'Profil mis à jour.' })
    } catch (err) {
      setProfileState({ loading: false, error: getErrorMessage(err), success: '' })
    }
  }

  async function submitPassword(event) {
    event.preventDefault()
    if (passwordForm.nouveauMotDePasse !== passwordForm.confirmation) {
      setPasswordState({ loading: false, error: 'Les nouveaux mots de passe ne correspondent pas.', success: '' })
      return
    }
    setPasswordState({ loading: true, error: '', success: '' })
    try {
      await changePassword({
        ancienMotDePasse: passwordForm.ancienMotDePasse,
        nouveauMotDePasse: passwordForm.nouveauMotDePasse,
      })
      setPasswordForm({ ancienMotDePasse: '', nouveauMotDePasse: '', confirmation: '' })
      setPasswordState({ loading: false, error: '', success: 'Mot de passe modifié.' })
    } catch (err) {
      setPasswordState({ loading: false, error: getErrorMessage(err), success: '' })
    }
  }

  return (
    <>
      <PageHeader title="Mon profil" description={`Compte ${getRoleLabel(user?.role)}.`} />
      <section className="panel">
        <h2>Informations personnelles</h2>
        <form className="form-grid" onSubmit={submitProfile}>
          <label>Nom<input value={profileForm.nom} onChange={(e) => setProfileForm({ ...profileForm, nom: e.target.value })} required /></label>
          <label>Adresse e-mail<input type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} required /></label>
          <button className="primary-button" disabled={profileState.loading}>
            {profileState.loading ? 'Enregistrement…' : 'Enregistrer'}
          </button>
        </form>
        {profileState.error && <p className="form-error">{profileState.error}</p>}
        {profileState.success && <p className="success-message">{profileState.success}</p>}
      </section>

      <section className="panel">
        <h2>Changer le mot de passe</h2>
        <form className="form-grid" onSubmit={submitPassword}>
          <label className="wide-field">
            Mot de passe actuel
            <input type="password" autoComplete="current-password" value={passwordForm.ancienMotDePasse}
              onChange={(e) => setPasswordForm({ ...passwordForm, ancienMotDePasse: e.target.value })} required />
          </label>
          <label>
            Nouveau mot de passe (8 caractères min.)
            <input type="password" minLength={8} autoComplete="new-password" value={passwordForm.nouveauMotDePasse}
              onChange={(e) => setPasswordForm({ ...passwordForm, nouveauMotDePasse: e.target.value })} required />
          </label>
          <label>
            Confirmer le nouveau mot de passe
            <input type="password" minLength={8} autoComplete="new-password" value={passwordForm.confirmation}
              onChange={(e) => setPasswordForm({ ...passwordForm, confirmation: e.target.value })} required />
          </label>
          <button className="primary-button" disabled={passwordState.loading}>
            {passwordState.loading ? 'Modification…' : 'Modifier le mot de passe'}
          </button>
        </form>
        {passwordState.error && <p className="form-error">{passwordState.error}</p>}
        {passwordState.success && <p className="success-message">{passwordState.success}</p>}
      </section>
    </>
  )
}

export default ProfilePage
