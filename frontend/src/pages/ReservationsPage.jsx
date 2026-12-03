import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import PaginationBar from '../components/PaginationBar'
import { useSession } from '../features/auth/useSession'
import { ROLES } from '../utils/roles'
import { getErrorMessage } from '../services/api'
import { useReservations, useReservationMutations } from '../features/reservations/useReservations'
import { useStores } from '../features/stores/useStores'
import { getConditionMeta, getReservationStatusMeta } from '../utils/labels'

function ReservationsPage() {
  const { user } = useSession()
  const isAdmin = user.role === ROLES.ADMIN
  const [filters, setFilters] = useState({ magasin: '', statut: '', du: '', au: '', page: 1 })
  const [conditions, setConditions] = useState({})
  const stores = useStores({ enabled: isAdmin })

  const hasInvalidDateRange = Boolean(filters.du && filters.au && filters.du > filters.au)
  const queryFilters = {
    ...(isAdmin && filters.magasin ? { magasin: filters.magasin } : {}),
    ...(filters.statut ? { statut: filters.statut } : {}),
    ...(!hasInvalidDateRange && filters.du ? { du: new Date(`${filters.du}T00:00:00`).toISOString() } : {}),
    ...(!hasInvalidDateRange && filters.au ? { au: new Date(`${filters.au}T23:59:59.999`).toISOString() } : {}),
    ...(filters.page > 1 ? { page: filters.page } : {}),
  }
  const reservations = useReservations(
    Object.keys(queryFilters).length ? queryFilters : (isAdmin ? '' : ''),
    { enabled: !hasInvalidDateRange },
  )
  const items = reservations.data?.reservations || []
  const pagination = reservations.data?.pagination
  const { action: doAction } = useReservationMutations()

  function updateFilter(patch) {
    setFilters((prev) => ({ ...prev, ...patch, page: 1 }))
  }

  return (
    <>
      <PageHeader title="Réservations" description={isAdmin ? 'Vue de toutes les réservations.' : 'Réservations de votre magasin.'} />
      <section className="filter-bar">
        {isAdmin && (
          <label>
            Filtrer par magasin
            <select value={filters.magasin} onChange={(e) => updateFilter({ magasin: e.target.value })}>
              <option value="">Tous les magasins</option>
              {stores.data?.map((store) => <option key={store._id} value={store._id}>{store.nom}</option>)}
            </select>
          </label>
        )}
        <label>
          Statut
          <select value={filters.statut} onChange={(e) => updateFilter({ statut: e.target.value })}>
            <option value="">Tous</option>
            <option value="CONFIRMEE">Confirmée</option>
            <option value="EN_COURS">En cours</option>
            <option value="TERMINEE">Terminée</option>
            <option value="ANNULEE">Annulée</option>
          </select>
        </label>
        <label>
          Du
          <input type="date" value={filters.du} onChange={(e) => updateFilter({ du: e.target.value })} />
        </label>
        <label>
          Au
          <input type="date" value={filters.au} onChange={(e) => updateFilter({ au: e.target.value })} />
        </label>
      </section>
      {hasInvalidDateRange && <p className="form-error filter-error">La date « Du » doit être antérieure ou égale à « Au ».</p>}
      <section className="panel">
        <QueryMessage loading={!hasInvalidDateRange && reservations.isLoading} error={reservations.error} empty={!items.length && 'Aucune réservation trouvée.'}>
          <div className="table-wrap"><table><thead><tr><th>Client</th><th>Matériel</th><th>Magasin</th><th>Créneau</th><th>Statut</th>{!isAdmin && <th>Action</th>}</tr></thead>
            <tbody>{items.map((item) => {
              const statusMeta = getReservationStatusMeta(item.statut)
              const conditionMeta = getConditionMeta(item.etatConstate)
              return (
                <tr key={item._id}>
                  <td>{item.utilisateur?.nom}<small>{item.utilisateur?.email}</small></td>
                  <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td>
                  <td>{item.magasin?.nom || '—'}</td>
                  <td>{new Date(item.dateDebut).toLocaleString()}<small>jusqu'au {new Date(item.dateFin).toLocaleString()}</small></td>
                  <td>
                    <span className={statusMeta.badgeClass}>{statusMeta.label}</span>
                    {conditionMeta && <small>{conditionMeta.label}</small>}
                  </td>
                  {!isAdmin && <td className="action-cell">
                    {item.statut === 'CONFIRMEE' && <button className="small-button" disabled={doAction.isPending} onClick={() => doAction.mutate({ id: item._id, action: 'remise' })}>Enregistrer la remise</button>}
                    {item.statut === 'EN_COURS' && <div className="return-control">
                      <select value={conditions[item._id] || 'BON'} onChange={(e) => setConditions({ ...conditions, [item._id]: e.target.value })} aria-label="État du matériel au retour">
                        <option value="BON">Bon état</option><option value="ENDOMMAGE">Endommagé</option>
                      </select>
                      <button className="small-button" disabled={doAction.isPending} onClick={() => doAction.mutate({ id: item._id, action: 'retour', etatConstate: conditions[item._id] || 'BON' })}>Enregistrer le retour</button>
                    </div>}
                  </td>}
                </tr>
              )
            })}</tbody></table></div>
          <PaginationBar pagination={pagination} onPageChange={(page) => setFilters((prev) => ({ ...prev, page }))} />
          {doAction.error && <p className="form-error">{getErrorMessage(doAction.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default ReservationsPage
