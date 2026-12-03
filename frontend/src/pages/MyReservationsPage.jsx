import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import PaginationBar from '../components/PaginationBar'
import { getErrorMessage } from '../services/api'
import { useMyReservations, useReservationMutations } from '../features/reservations/useReservations'
import { getConditionMeta, getReservationStatusMeta } from '../utils/labels'

function MyReservationsPage({ view = 'reservations' }) {
  const isLoansPage = view === 'loans'
  const [statusFilter, setStatusFilter] = useState('')
  const [page, setPage] = useState(1)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  const queryParams = isLoansPage
    ? {}
    : { ...(statusFilter ? { statut: statusFilter } : {}), ...(page > 1 ? { page } : {}) }
  const reservations = useMyReservations(queryParams)
  const { cancel } = useReservationMutations()
  const items = reservations.data?.reservations || []
  const pagination = reservations.data?.pagination
  const visibleReservations = isLoansPage
    ? items.filter((item) => ['EN_COURS', 'TERMINEE'].includes(item.statut))
    : items

  function renderLoanStatus(item) {
    const isLate = item.statut === 'EN_COURS' && new Date(item.dateFin).getTime() < now
    if (isLate) return <span className="badge red">En retard</span>
    if (item.statut === 'EN_COURS') return <span className="badge amber">En cours</span>
    const condition = getConditionMeta(item.etatConstate)
    if (condition) return <span className={condition.badgeClass}>{condition.label}</span>
    return <span className="badge gray">{item.statut}</span>
  }

  return (
    <>
      <PageHeader
        title={isLoansPage ? 'Mes emprunts' : 'Mes réservations'}
        description={isLoansPage ? 'Retrouvez le matériel emprunté et vos retours.' : 'Consultez vos réservations et leur état.'}
      />
      {!isLoansPage && (
        <section className="filter-bar">
          <label>
            Statut
            <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1) }}>
              <option value="">Tous</option>
              <option value="CONFIRMEE">Confirmée</option>
              <option value="EN_COURS">En cours</option>
              <option value="TERMINEE">Terminée</option>
              <option value="ANNULEE">Annulée</option>
            </select>
          </label>
        </section>
      )}
      <section className="panel">
        <QueryMessage
          loading={reservations.isLoading}
          error={reservations.error}
          empty={!visibleReservations.length && (isLoansPage ? 'Aucun emprunt à afficher.' : 'Vous n’avez pas encore de réservation.')}
        >
          {isLoansPage ? (
            <div className="table-wrap"><table><thead><tr><th>Matériel</th><th>Magasin</th><th>Sortie</th><th>Fin prévue</th><th>Retour</th><th>État</th></tr></thead>
              <tbody>{visibleReservations.map((item) => <tr key={item._id}>
                <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td>
                <td>{item.magasin?.nom || '—'}</td>
                <td>{item.dateSortieReelle ? new Date(item.dateSortieReelle).toLocaleString() : '—'}</td>
                <td>{new Date(item.dateFin).toLocaleString()}</td>
                <td>{item.dateRetourReelle ? new Date(item.dateRetourReelle).toLocaleString() : 'En cours'}</td>
                <td>{renderLoanStatus(item)}</td>
              </tr>)}</tbody></table></div>
          ) : (
            <div className="table-wrap"><table><thead><tr><th>Matériel</th><th>Magasin</th><th>Début</th><th>Fin prévue</th><th>Statut</th><th></th></tr></thead>
              <tbody>{visibleReservations.map((item) => {
                const statusMeta = getReservationStatusMeta(item.statut)
                const canCancel = item.statut === 'CONFIRMEE' && new Date(item.dateDebut).getTime() > now
                return (
                  <tr key={item._id}>
                    <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td>
                    <td>{item.magasin?.nom || '—'}</td>
                    <td>{new Date(item.dateDebut).toLocaleString()}</td>
                    <td>{new Date(item.dateFin).toLocaleString()}</td>
                    <td><span className={statusMeta.badgeClass}>{statusMeta.label}</span></td>
                    <td>
                      {canCancel && (
                        <button className="small-button danger-button" disabled={cancel.isPending} onClick={() => cancel.mutate(item._id)}>
                          Annuler
                        </button>
                      )}
                      {item.statut === 'CONFIRMEE' && !canCancel && <small>Créneau démarré</small>}
                    </td>
                  </tr>
                )
              })}</tbody></table></div>
          )}
          {!isLoansPage && <PaginationBar pagination={pagination} onPageChange={setPage} />}
          {cancel.error && <p className="form-error">{getErrorMessage(cancel.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default MyReservationsPage
