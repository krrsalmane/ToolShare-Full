import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { getErrorMessage } from '../services/api'
import { useUserMutations, useUsers } from '../features/users/useUsers'
import { useStores } from '../features/stores/useStores'
import { getRoleLabel } from '../utils/labels'

function UsersPage() {
  const [form, setForm] = useState({ nom: '', email: '', motDePasse: '', role: 'UTILISATEUR', magasin: '' })
  const [filters, setFilters] = useState({ role: '', actif: '' })
  const [editing, setEditing] = useState(null)
  const users = useUsers(filters)
  const stores = useStores()
  const { create: createUser, update: updateUser, toggle: toggleUser, assignStore } = useUserMutations({
    onCreated: () => setForm({ nom: '', email: '', motDePasse: '', role: 'UTILISATEUR', magasin: '' }),
    onUpdated: () => setEditing(null),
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
          <label>Rôle<select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value, magasin: e.target.value === 'GESTIONNAIRE' ? form.magasin : '' })}>
            <option value="UTILISATEUR">Client</option><option value="GESTIONNAIRE">Manager</option>
          </select></label>
          {form.role === 'GESTIONNAIRE' && <label>Magasin<select value={form.magasin} onChange={(e) => setForm({ ...form, magasin: e.target.value })} required>
            <option value="">Choisir un magasin</option>{stores.data?.filter((s) => s.actif).map((s) => <option key={s._id} value={s._id}>{s.nom}</option>)}
          </select></label>}
          <button className="primary-button" disabled={createUser.isPending}>Créer le compte</button>
        </form>
        {createUser.error && <p className="form-error">{getErrorMessage(createUser.error)}</p>}
      </section>
      <section className="filter-bar">
        <label>
          Filtrer par rôle
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
            <option value="">Tous</option>
            <option value="ADMIN">Administrateur</option>
            <option value="GESTIONNAIRE">Manager</option>
            <option value="UTILISATEUR">Client</option>
          </select>
        </label>
        <label>
          Filtrer par état
          <select value={filters.actif} onChange={(e) => setFilters({ ...filters, actif: e.target.value })}>
            <option value="">Tous</option>
            <option value="true">Actifs</option>
            <option value="false">Désactivés</option>
          </select>
        </label>
      </section>
      <section className="panel">
        <QueryMessage loading={users.isLoading} error={users.error} empty={!users.data?.length && 'Aucun utilisateur.'}>
          <div className="table-wrap"><table><thead><tr><th>Nom</th><th>E-mail</th><th>Rôle</th><th>Magasin</th><th>État</th><th>Actions</th></tr></thead>
            <tbody>{users.data?.map((person) => {
              const isEditing = editing?._id === person._id
              const isAdminAccount = person.role === 'ADMIN'
              return (
                <tr key={person._id}>
                  <td>{isEditing ? <input aria-label={`Nom de ${person.nom}`} value={editing.nom} onChange={(e) => setEditing({ ...editing, nom: e.target.value })} /> : person.nom}</td>
                  <td>{isEditing ? <input type="email" aria-label={`E-mail de ${person.nom}`} value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} /> : person.email}</td>
                  <td>{getRoleLabel(person.role)}</td>
                  <td>{person.role === 'GESTIONNAIRE' ? <select value={person.magasin || ''} aria-label={`Magasin de ${person.nom}`}
                    onChange={(e) => assignStore.mutate({ id: person._id, magasin: e.target.value })}>
                    <option value="">Choisir un magasin</option>{stores.data?.filter((s) => s.actif).map((s) => <option key={s._id} value={s._id}>{s.nom}</option>)}
                  </select> : '—'}</td>
                  <td><span className={person.actif ? 'badge green' : 'badge gray'}>{person.actif ? 'Actif' : 'Désactivé'}</span></td>
                  <td className="action-cell">
                    {isAdminAccount ? 'Protégé' : <>
                      {isEditing ? <>
                        <button className="small-button" disabled={updateUser.isPending}
                          onClick={() => updateUser.mutate({ id: person._id, body: { nom: editing.nom, email: editing.email } })}>
                          Enregistrer
                        </button>
                        <button className="small-button" onClick={() => setEditing(null)}>Annuler</button>
                      </> : (
                        <button className="small-button" onClick={() => setEditing({ _id: person._id, nom: person.nom, email: person.email })}>
                          Modifier
                        </button>
                      )}
                      <button className="small-button" disabled={toggleUser.isPending} onClick={() => toggleUser.mutate({ id: person._id, active: person.actif })}>
                        {person.actif ? 'Désactiver' : 'Activer'}
                      </button>
                    </>}
                  </td>
                </tr>
              )
            })}</tbody></table></div>
          {updateUser.error && <p className="form-error">{getErrorMessage(updateUser.error)}</p>}
          {toggleUser.error && <p className="form-error">{getErrorMessage(toggleUser.error)}</p>}
          {assignStore.error && <p className="form-error">{getErrorMessage(assignStore.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default UsersPage
