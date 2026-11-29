import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { useSession } from '../features/auth/useSession'
import api, { getErrorMessage } from '../services/api'

function ToolsPage() {
  const client = useQueryClient()
  const { user } = useSession()
  const [form, setForm] = useState({ reference: '', nom: '', description: '' })
  const [editing, setEditing] = useState(null)
  const tools = useQuery({ queryKey: ['tools', 'manager'], queryFn: async () => (await api.get('/materiels')).data.materiels })
  const createTool = useMutation({
    mutationFn: (body) => api.post('/materiels', body),
    onSuccess: () => { setForm({ reference: '', nom: '', description: '' }); client.invalidateQueries({ queryKey: ['tools'] }) },
  })
  const actionTool = useMutation({
    mutationFn: ({ id, action }) => api.patch(`/materiels/${id}/${action}`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['tools'] }),
  })
  const updateTool = useMutation({
    mutationFn: ({ id, body }) => api.patch(`/materiels/${id}`, body),
    onSuccess: () => { setEditing(null); client.invalidateQueries({ queryKey: ['tools'] }) },
  })

  function submit(event) {
    event.preventDefault()
    createTool.mutate(form)
  }

  return (
    <>
      <PageHeader title="Matériel du magasin" description={`Gestion du stock de ${user.magasin?.nom || 'votre magasin'}.`} />
      <section className="panel">
        <h2>Ajouter du matériel</h2>
        <form className="form-grid" onSubmit={submit}>
          <label>Référence<input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} required /></label>
          <label>Nom du matériel<input value={form.nom} onChange={(e) => setForm({ ...form, nom: e.target.value })} required /></label>
          <label className="wide-field">Description<input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
          <button className="primary-button" disabled={createTool.isPending}>Ajouter</button>
        </form>
        {createTool.error && <p className="form-error">{getErrorMessage(createTool.error)}</p>}
      </section>
      <section className="panel">
        <QueryMessage loading={tools.isLoading} error={tools.error} empty={!tools.data?.length && 'Aucun matériel pour le moment.'}>
          <div className="table-wrap"><table><thead><tr><th>Référence</th><th>Matériel</th><th>Disponibilité</th><th>État</th><th>Actions</th></tr></thead>
            <tbody>{tools.data?.map((tool) => <tr key={tool._id}>
              <td>{editing?._id === tool._id ? <input aria-label="Référence" value={editing.reference} onChange={(e) => setEditing({ ...editing, reference: e.target.value })} /> : tool.reference}</td>
              <td>{editing?._id === tool._id ? <div className="edit-tool-fields">
                <input aria-label="Nom du matériel" value={editing.nom} onChange={(e) => setEditing({ ...editing, nom: e.target.value })} />
                <input aria-label="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div> : <>{tool.nom}<small>{tool.description}</small></>}</td>
              <td><span className={tool.disponible ? 'badge green' : 'badge gray'}>{tool.disponible ? 'Disponible' : 'Indisponible'}</span></td>
              <td>{tool.actif ? 'Actif' : 'Désactivé'}</td>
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
            </tr>)}</tbody></table></div>
          {actionTool.error && <p className="form-error">{getErrorMessage(actionTool.error)}</p>}
          {updateTool.error && <p className="form-error">{getErrorMessage(updateTool.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default ToolsPage
