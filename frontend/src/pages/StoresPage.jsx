import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import api, { getErrorMessage } from '../services/api'

function StoresPage() {
  const client = useQueryClient()
  const [nom, setNom] = useState('')
  const [localisation, setLocalisation] = useState('')
  const [edits, setEdits] = useState({})
  const stores = useQuery({ queryKey: ['stores'], queryFn: async () => (await api.get('/magasins')).data.magasins })
  const saveStore = useMutation({
    mutationFn: (body) => api.post('/magasins', body),
    onSuccess: () => { setNom(''); setLocalisation(''); client.invalidateQueries({ queryKey: ['stores'] }) },
  })
  const changeStore = useMutation({
    mutationFn: ({ id, action, body }) => api.patch(`/magasins/${id}${action}`, body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['stores'] }),
  })
  const updateStore = useMutation({
    mutationFn: ({ id, body }) => api.patch(`/magasins/${id}`, body),
    onSuccess: () => client.invalidateQueries({ queryKey: ['stores'] }),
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
          <input value={nom} onChange={(event) => setNom(event.target.value)} placeholder="Nom du magasin" required />
          <input value={localisation} onChange={(event) => setLocalisation(event.target.value)} placeholder="Localisation" />
          <button className="primary-button" disabled={saveStore.isPending}>Ajouter</button>
        </form>
        {saveStore.error && <p className="form-error">{getErrorMessage(saveStore.error)}</p>}
      </section>
      <section className="panel">
        <QueryMessage loading={stores.isLoading} error={stores.error} empty={!stores.data?.length && 'Aucun magasin.'}>
          <div className="table-wrap"><table><thead><tr><th>Magasin</th><th>Localisation</th><th>État</th><th>Action</th></tr></thead>
            <tbody>{stores.data?.map((store) => <tr key={store._id}>
              <td><input aria-label={`Nom de ${store.nom}`} value={edits[store._id]?.nom ?? store.nom}
                onChange={(e) => setEdits({ ...edits, [store._id]: { ...edits[store._id], nom: e.target.value } })} /></td>
              <td><input aria-label={`Localisation de ${store.nom}`} value={edits[store._id]?.localisation ?? store.localisation ?? ''}
                onChange={(e) => setEdits({ ...edits, [store._id]: { ...edits[store._id], localisation: e.target.value } })} /></td>
              <td><span className={store.actif ? 'badge green' : 'badge gray'}>{store.actif ? 'Actif' : 'Désactivé'}</span></td>
              <td className="action-cell">
                <button className="small-button" onClick={() => updateStore.mutate({ id: store._id, body: edits[store._id] || { nom: store.nom, localisation: store.localisation || '' } })}>Enregistrer</button>
                <button className="small-button" onClick={() => changeStore.mutate({ id: store._id, action: store.actif ? '/desactiver' : '/activer' })}>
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
