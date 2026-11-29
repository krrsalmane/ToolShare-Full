import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import api, { getErrorMessage } from '../services/api'

function MyReservationsPage() {
  const client = useQueryClient()
  const reservations = useQuery({
    queryKey: ['my-reservations'],
    queryFn: async () => (await api.get('/reservations/mes-reservations', { params: { limit: 100 } })).data.reservations,
  })
  const cancel = useMutation({
    mutationFn: (id) => api.patch(`/reservations/${id}/annuler`),
    onSuccess: () => client.invalidateQueries({ queryKey: ['my-reservations'] }),
  })

  return (
    <>
      <PageHeader title="Mes réservations" description="Consultez vos réservations et leur état." />
      <section className="panel">
        <QueryMessage loading={reservations.isLoading} error={reservations.error} empty={!reservations.data?.length && 'Vous n’avez pas encore de réservation.'}>
          <div className="table-wrap"><table><thead><tr><th>Matériel</th><th>Magasin</th><th>Début</th><th>Fin prévue</th><th>Statut</th><th></th></tr></thead>
            <tbody>{reservations.data?.map((item) => <tr key={item._id}>
              <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td><td>{item.magasin?.nom}</td>
              <td>{new Date(item.dateDebut).toLocaleString()}</td><td>{new Date(item.dateFin).toLocaleString()}</td>
              <td><span className="badge gray">{item.statut}</span></td>
              <td>{item.statut === 'CONFIRMEE' && <button className="small-button danger-button" disabled={cancel.isPending} onClick={() => cancel.mutate(item._id)}>Annuler</button>}</td>
            </tr>)}</tbody></table></div>
          {cancel.error && <p className="form-error">{getErrorMessage(cancel.error)}</p>}
        </QueryMessage>
      </section>
    </>
  )
}

export default MyReservationsPage
