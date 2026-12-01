import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { getErrorMessage } from '../services/api'
import { useMyReservations, useReservationMutations } from '../features/reservations/useReservations'

function MyReservationsPage({ view = 'reservations' }) {
  const isLoansPage = view === 'loans'
  const reservations = useMyReservations()
  const { cancel } = useReservationMutations()
  const visibleReservations = isLoansPage
    ? reservations.data?.filter((item) => ['EN_COURS', 'TERMINEE'].includes(item.statut))
    : reservations.data

  return (
    <>
      <PageHeader
        title={isLoansPage ? 'Mes emprunts' : 'Mes réservations'}
        description={isLoansPage ? 'Retrouvez le matériel emprunté et vos retours.' : 'Consultez vos réservations et leur état.'}
      />
      <section className="panel">
        <QueryMessage
          loading={reservations.isLoading}
          error={reservations.error}
          empty={!visibleReservations?.length && (isLoansPage ? 'Aucun emprunt à afficher.' : 'Vous n’avez pas encore de réservation.')}
        >
          <div className="table-wrap"><table><thead><tr><th>Matériel</th><th>Magasin</th><th>Début</th><th>Fin prévue</th><th>Statut</th><th></th></tr></thead>
            <tbody>{visibleReservations?.map((item) => <tr key={item._id}>
              <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td><td>{item.magasin?.nom}</td>
              <td>{new Date(item.dateDebut).toLocaleString()}</td><td>{new Date(item.dateFin).toLocaleString()}</td>
              <td><span className="badge gray">{item.statut}</span></td>
              <td>{!isLoansPage && item.statut === 'CONFIRMEE' && <button className="small-button danger-button" disabled={cancel.isPending} onClick={() => cancel.mutate(item._id)}>Annuler</button>}</td>
            </tr>)}</tbody></table></div>
          {cancel.error && <p className="form-error">{getErrorMessage(cancel.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default MyReservationsPage
