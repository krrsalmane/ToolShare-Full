import { useMemo, useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import PaginationBar from '../components/PaginationBar'
import { useSession } from '../features/auth/useSession'
import { ROLES } from '../utils/roles'
import { getErrorMessage } from '../services/api'
import { useStore, useStores } from '../features/stores/useStores'
import { useToolMutations, useTools } from '../features/tools/useTools'

function ToolsPage() {
  const { user } = useSession()
  const isAdmin = user.role === ROLES.ADMIN
  const [form, setForm] = useState({ reference: '', nom: '', description: '', magasin: '' })
  const [filters, setFilters] = useState({ magasin: '', disponible: '', actif: '', page: 1 })
  const [editing, setEditing] = useState(null)

  const managerStore = useStore(!isAdmin ? user.magasin : '', { enabled: !isAdmin && Boolean(user.magasin) })
  const stores = useStores({ enabled: isAdmin })
  const storesById = useMemo(
    () => Object.fromEntries((stores.data || []).map((store) => [store._id, store])),
    [stores.data],
  )

  const hasAssignedStore = isAdmin ? Boolean(form.magasin) : Boolean(user.magasin)
  const tools = useTools(isAdmin ? filters : { disponible: filters.disponible, actif: filters.actif, page: filters.page })
  const items = tools.data?.materiels || []
  const pagination = tools.data?.pagination

  const { create: createTool, action: actionTool, update: updateTool } = useToolMutations({
    onCreated: () => setForm((prev) => ({ reference: '', nom: '', description: '', magasin: isAdmin ? prev.magasin : '' })),
    onUpdated: () => setEditing(null),
  })

  function submit(event) {
    event.preventDefault()
    if (!hasAssignedStore) return
    const payload = { reference: form.reference, nom: form.nom, description: form.description }
    if (isAdmin) payload.magasin = form.magasin
    createTool.mutate(payload)
  }

  const description = isAdmin
    ? 'Consultez le parc matériel de tous les magasins et ajoutez de nouveaux équipements.'
    : `Gestion du stock de ${managerStore.data?.nom || 'votre magasin'}.`

  return (
    <>
      <PageHeader title={isAdmin ? 'Parc matériel' : 'Matériel du magasin'} description={description} />
      <section className="panel">
        <h2>Ajouter du matériel</h2>
        {!isAdmin && !user.magasin && (
          <p className="notice error-notice">
            Votre compte gestionnaire n'est associé à aucun magasin. Demandez à un administrateur de vous en affecter un.
          </p>
        )}
        <form className="form-grid" onSubmit={submit}>
          {isAdmin && (
            <label className="wide-field">
              Magasin
              <select value={form.magasin} onChange={(e) => setForm({ ...form, magasin: e.target.value })} required>
                <option value="">Choisir un magasin</option>
                {stores.data?.filter((s) => s.actif).map((s) => (
                  <option key={s._id} value={s._id}>{s.nom}</option>
                ))}
              </select>
            </label>
          )}
          <label>Référence<input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} maxLength={50} required /></label>
          <label>Nom du matériel<input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} maxLength={100} required /></label>
          <label className="wide-field">Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={500} /></label>
          <button className="primary-button" disabled={!hasAssignedStore || createTool.isPending}>Ajouter</button>
        </form>
        {createTool.error && <p className="form-error">{getErrorMessage(createTool.error)}</p>}
      </section>

      <section className="filter-bar">
        {isAdmin && (
          <label>
            Filtrer par magasin
            <select value={filters.magasin} onChange={(e) => setFilters({ ...filters, magasin: e.target.value, page: 1 })}>
              <option value="">Tous les magasins</option>
              {stores.data?.map((store) => <option key={store._id} value={store._id}>{store.nom}</option>)}
            </select>
          </label>
        )}
        <label>
          Disponibilité
          <select value={filters.disponible} onChange={(e) => setFilters({ ...filters, disponible: e.target.value, page: 1 })}>
            <option value="">Toutes</option>
            <option value="true">Disponible</option>
            <option value="false">Indisponible</option>
          </select>
        </label>
        <label>
          État
          <select value={filters.actif} onChange={(e) => setFilters({ ...filters, actif: e.target.value, page: 1 })}>
            <option value="">Tous</option>
            <option value="true">Actifs</option>
            <option value="false">Désactivés</option>
          </select>
        </label>
      </section>

      <section className="panel">
        <QueryMessage loading={tools.isLoading} error={tools.error} empty={!items.length && 'Aucun matériel pour le moment.'}>
          <div className="table-wrap"><table><thead><tr>
            <th>Référence</th><th>Matériel</th>{isAdmin && <th>Magasin</th>}<th>Disponibilité</th><th>État</th>{!isAdmin && <th>Actions</th>}
          </tr></thead>
            <tbody>{items.map((tool) => <tr key={tool._id}>
              <td>{editing?._id === tool._id ? <input aria-label="Référence" maxLength={50} value={editing.reference} onChange={(e) => setEditing({ ...editing, reference: e.target.value })} /> : tool.reference}</td>
              <td>{editing?._id === tool._id ? <div className="edit-tool-fields">
                <input aria-label="Nom du matériel" maxLength={100} value={editing.nom} onChange={(e) => setEditing({ ...editing, nom: e.target.value })} />
                <input aria-label="Description" maxLength={500} value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div> : <>{tool.nom}<small>{tool.description}</small></>}</td>
              {isAdmin && <td>{storesById[tool.magasin]?.nom || '—'}</td>}
              <td><span className={tool.disponible ? 'badge green' : 'badge gray'}>{tool.disponible ? 'Disponible' : 'Indisponible'}</span></td>
              <td><span className={tool.actif ? 'badge green' : 'badge gray'}>{tool.actif ? 'Actif' : 'Désactivé'}</span></td>
              {!isAdmin && (
                <td className="action-cell">
                  {editing?._id === tool._id ? <>
                    <button className="small-button" disabled={updateTool.isPending} onClick={() => updateTool.mutate({ id: tool._id, body: { reference: editing.reference, nom: editing.nom, description: editing.description } })}>Enregistrer</button>
                    <button className="small-button" onClick={() => setEditing(null)}>Annuler</button>
                  </> : <button className="small-button" onClick={() => setEditing({ _id: tool._id, reference: tool.reference, nom: tool.nom, description: tool.description || '' })}>Modifier</button>}
                  {tool.actif && <button className="small-button" disabled={actionTool.isPending} onClick={() => actionTool.mutate({ id: tool._id, action: tool.disponible ? 'indisponible' : 'remise-en-service' })}>
                    {tool.disponible ? 'Marquer indisponible' : 'Remettre en service'}
                  </button>}
                  {tool.actif && <button className="small-button danger-button" disabled={actionTool.isPending} onClick={() => actionTool.mutate({ id: tool._id, action: 'desactiver' })}>Désactiver</button>}
                </td>
              )}
            </tr>)}</tbody></table></div>
          <PaginationBar pagination={pagination} onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))} />
          {actionTool.error && <p className="form-error">{getErrorMessage(actionTool.error)}</p>}
          {updateTool.error && <p className="form-error">{getErrorMessage(updateTool.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default ToolsPage
