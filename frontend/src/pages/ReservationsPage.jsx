import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { useSession } from '../features/auth/useSession'
import { ROLES } from '../utils/roles'
import api, { getErrorMessage } from '../services/api'

function ReservationsPage() {
  const client = useQueryClient()
  const { user } = useSession()
  const isAdmin = user.role === ROLES.ADMIN
  const [storeId, setStoreId] = useState('')
  const [conditions, setConditions] = useState({})
  const stores = useQuery({ queryKey: ['stores'], queryFn: async () => (await api.get('/magasins')).data.magasins, enabled: isAdmin })
  const reservations = useQuery({
    queryKey: ['reservations', isAdmin ? storeId : 'manager'],
    queryFn: async () => (await api.get('/reservations', { params: storeId ? { magasin: storeId } : {} })).data.reservations,
  })
  const doAction = useMutation({
    mutationFn: ({ id, action, etatConstate }) => api.patch(`/reservations/${id}/${action}`, etatConstate ? { etatConstate } : {}),
    onSuccess: () => { client.invalidateQueries({ queryKey: ['reservations'] }); client.invalidateQueries({ queryKey: ['movements'] }) },
  })

  return (
    <>
      <PageHeader title="Réservations" description={isAdmin ? 'Vue de toutes les réservations.' : 'Réservations de votre magasin.'} />
      {isAdmin && <section className="filter-bar"><label>Filtrer par magasin<select value={storeId} onChange={(e) => setStoreId(e.target.value)}>
        <option value="">Tous les magasins</option>{stores.data?.map((store) => <option key={store._id} value={store._id}>{store.nom}</option>)}
      </select></label></section>}
      <section className="panel">
        <QueryMessage loading={reservations.isLoading} error={reservations.error} empty={!reservations.data?.length && 'Aucune réservation trouvée.'}>
          <div className="table-wrap"><table><thead><tr><th>Client</th><th>Matériel</th><th>Magasin</th><th>Créneau</th><th>Statut</th>{!isAdmin && <th>Action</th>}</tr></thead>
            <tbody>{reservations.data?.map((item) => <tr key={item._id}>
              <td>{item.utilisateur?.nom}<small>{item.utilisateur?.email}</small></td>
              <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td>
              <td>{item.magasin?.nom || '—'}</td>
              <td>{new Date(item.dateDebut).toLocaleString()}<small>jusqu'au {new Date(item.dateFin).toLocaleString()}</small></td>
              <td><span className="badge gray">{item.statut}</span></td>
              {!isAdmin && <td className="action-cell">
                {item.statut === 'CONFIRMEE' && <button className="small-button" disabled={doAction.isPending} onClick={() => doAction.mutate({ id: item._id, action: 'remise' })}>Enregistrer la remise</button>}
                {item.statut === 'EN_COURS' && <div className="return-control">
                  <select value={conditions[item._id] || 'BON'} onChange={(e) => setConditions({ ...conditions, [item._id]: e.target.value })} aria-label="État du matériel au retour">
                    <option value="BON">Bon état</option><option value="ENDOMMAGE">Endommagé</option>
                  </select>
                  <button className="small-button" disabled={doAction.isPending} onClick={() => doAction.mutate({ id: item._id, action: 'retour', etatConstate: conditions[item._id] || 'BON' })}>Enregistrer le retour</button>
                </div>}
              </td>}
            </tr>)}</tbody></table></div>
          {doAction.error && <p className="form-error">{getErrorMessage(doAction.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default ReservationsPage
