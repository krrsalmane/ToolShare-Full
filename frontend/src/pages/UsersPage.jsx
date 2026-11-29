import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import api, { getErrorMessage } from '../services/api'

function UsersPage() {
  const client = useQueryClient()
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '', role: 'UTILISATEUR', magasin: '' })
  const users = useQuery({ queryKey: ['users'], queryFn: async () => (await api.get('/users')).data.users })
  const stores = useQuery({ queryKey: ['stores'], queryFn: async () => (await api.get('/magasins')).data.magasins })
  const createUser = useMutation({
    mutationFn: (data) => api.post('/users', data),
    onSuccess: () => { setForm({ nom: '', email: '', motDePasse: '', role: 'UTILISATEUR', magasin: '' }); client.invalidateQueries({ queryKey: ['users'] }) },
  })
  const toggleUser = useMutation({
    mutationFn: ({ id, active }) => api.patch(`/users/${id}/${active ? 'desactiver' : 'activer'}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['users'] }),
  })
  const assignStore = useMutation({
    mutationFn: ({ id, magasin }) => api.patch(`/admin/gestionnaires/${id}/magasin`, { magasin }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['users'] }),
  })

  function submit(event) {
    event.preventDefault()
    const data = { ...form }
    if (data.role !== 'GESTIONNAIRE') delete data.magasin
    createUser.mutate(data)
  }

  return (
    <>
      <PageHeader title="Utilisateurs" description="Créez les comptes et gérez leurs accès." />
      <section className="panel">
        <h2>Créer un compte</h2>
        <form className="form-grid" onSubmit={submit}>
          <label>Nom<input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required /></label>
          <label>Adresse e-mail<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></label>
          <label>Mot de passe<input type="password" minLength="8" value={form.motDePasse} onChange={(e) => setForm({ ...form, motDePasse: e.target.value })} required /></label>
          <label>Rôle<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
            <option value="UTILISATEUR">Client</option><option value="GESTIONNAIRE">Manager</option>
          </select></label>
          {form.role === 'GESTIONNAIRE' && <label>Magasin<select value={form.magasin} onChange={(e) => setForm({ ...form, magasin: e.target.value })} required>
            <option value="">Choisir un magasin</option>{stores.data?.filter((s) => s.actif).map((s) => <option key={s._id} value={s._id}>{s.nom}</option>)}
          </select></label>}
          <button className="primary-button" disabled={createUser.isPending}>Créer le compte</button>
        </form>
        {createUser.error && <p className="form-error">{getErrorMessage(createUser.error)}</p>}
      </section>
      <section className="panel">
        <QueryMessage loading={users.isLoading} error={users.error} empty={!users.data?.length && 'Aucun utilisateur.'}>
          <div className="table-wrap"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Magasin</th><th>État</th><th></th></tr></thead>
            <tbody>{users.data?.map((person) => <tr key={person._id}>
              <td>{person.nom}</td><td>{person.email}</td><td>{person.role}</td>
              <td>{person.role === 'GESTIONNAIRE' ? <select value={person.magasin || ''} aria-label={`Magasin de ${person.nom}`}
                onChange={(e) => assignStore.mutate({ id: person._id, magasin: e.target.value })}>
                <option value="">Choisir un magasin</option>{stores.data?.filter((s) => s.actif).map((s) => <option key={s._id} value={s._id}>{s.nom}</option>)}
              </select> : '—'}</td>
              <td><span className={person.actif ? 'badge green' : 'badge gray'}>{person.actif ? 'Actif' : 'Désactivé'}</span></td>
              <td><button className="small-button" onClick={() => toggleUser.mutate({ id: person._id, active: person.actif })}>
                {person.actif ? 'Désactiver' : 'Activer'}
              </button></td>
            </tr>)}</tbody></table></div>
          {toggleUser.error && <p className="form-error">{getErrorMessage(toggleUser.error)}</p>}
          {assignStore.error && <p className="form-error">{getErrorMessage(assignStore.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default UsersPage
