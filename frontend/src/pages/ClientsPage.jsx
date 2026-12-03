import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import { getErrorMessage } from '../services/api'
import { useUserMutations } from '../features/users/useUsers'

function ClientsPage() {
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '' })
  const [createdClient, setCreatedClient] = useState(null)
  const { create: createUser } = useUserMutations({
    onCreated: () => setForm({ nom: '', email: '', motDePasse: '' }),
  })

  function submit(event) {
    event.preventDefault()
    setCreatedClient(null)
    createUser.mutate(
      { ...form, role: 'UTILISATEUR' },
      { onSuccess: (response) => setCreatedClient(response.data?.user || null) },
    )
  }

  return (
    <>
      <PageHeader title="Clients" description="Créez des comptes clients pour accéder aux réservations." />
      <section className="panel">
        <h2>Créer un compte client</h2>
        <form className="form-grid" onSubmit={submit}>
          <label>Nom<input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required /></label>
          <label>Adresse e-mail<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label className="wide-field">
            Mot de passe (8 caractères minimum)
            <input type="password" minLength={8} value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required />
          </label>
          <button className="primary-button" disabled={createUser.isPending}>
            {createUser.isPending ? 'Création…' : 'Créer le compte'}
          </button>
        </form>
        {createUser.error && <p className="form-error">{getErrorMessage(createUser.error)}</p>}
        {createdClient && (
          <p className="success-message">
            Compte client créé pour {createdClient.nom} ({createdClient.email}).
          </p>
        )}
      </section>
    </>
  )
}

export default ClientsPage
