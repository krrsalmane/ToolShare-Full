import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { getErrorMessage } from '../services/api'
import { useStoreMutations, useStores } from '../features/stores/useStores'

function StoresPage() {
  const [nom, setNom] = useState('')
  const [localisation, setLocalisation] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [edits, setEdits] = useState({})
  const stores = useStores(statusFilter ? { actif: statusFilter } : {})
  const { create: saveStore, change: changeStore, update: updateStore } = useStoreMutations({
    onCreated: () => { setNom(''); setLocalisation('') },
    onUpdated: ({ id }) => setEdits((prev) => {
      const next = { ...prev }
      delete next[id]
      return next
    }),
  })

  function submit(event) {
    event.preventDefault()
    saveStore.mutate({ nom, localisation })
  }

  return (
    <>
      <PageHeader title="Magasins" description="Créez et gérez les magasins ToolShare." />
      <section className="panel">
        <h2>Ajouter un magasin</h2>
        <form className="inline-form" onSubmit={submit}>
          <input value={nom} onChange={(event) => setNom(event.target.value)} placeholder="Nom du magasin" maxLength={100} required />
          <input value={localisation} onChange={(event) => setLocalisation(event.target.value)} placeholder="Localisation" maxLength={200} />
          <button className="primary-button" disabled={saveStore.isPending}>Ajouter</button>
        </form>
        {saveStore.error && <p className="form-error">{getErrorMessage(saveStore.error)}</p>}
      </section>
      <section className="filter-bar">
        <label>
          Filtrer par état
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Tous</option>
            <option value="true">Actifs</option>
            <option value="false">Désactivés</option>
          </select>
        </label>
      </section>
      <section className="panel">
        <QueryMessage loading={stores.isLoading} error={stores.error} empty={!stores.data?.length && 'Aucun magasin.'}>
          <div className="table-wrap"><table><thead><tr><th>Magasin</th><th>Localisation</th><th>État</th><th>Action</th></tr></thead>
            <tbody>{stores.data?.map((store) => <tr key={store._id}>
              <td><input aria-label={`Nom de ${store.nom}`} maxLength={100} value={edits[store._id]?.nom ?? store.nom}
                onChange={(e) => setEdits({ ...edits, [store._id]: { ...edits[store._id], nom: e.target.value } })} /></td>
              <td><input aria-label={`Localisation de ${store.nom}`} maxLength={200} value={edits[store._id]?.localisation ?? store.localisation ?? ''}
                onChange={(e) => setEdits({ ...edits, [store._id]: { ...edits[store._id], localisation: e.target.value } })} /></td>
              <td><span className={store.actif ? 'badge green' : 'badge gray'}>{store.actif ? 'Actif' : 'Désactivé'}</span></td>
              <td className="action-cell">
                <button className="small-button" disabled={updateStore.isPending}
                  onClick={() => updateStore.mutate({ id: store._id, body: edits[store._id] || { nom: store.nom, localisation: store.localisation || '' } })}>
                  Enregistrer
                </button>
                <button className="small-button" disabled={changeStore.isPending}
                  onClick={() => changeStore.mutate({ id: store._id, action: store.actif ? '/desactiver' : '/activer' })}>
                  {store.actif ? 'Désactiver' : 'Activer'}
                </button>
              </td>
            </tr>)}</tbody></table></div>
          {changeStore.error && <p className="form-error">{getErrorMessage(changeStore.error)}</p>}
          {updateStore.error && <p className="form-error">{getErrorMessage(updateStore.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default StoresPage
