import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import api from '../services/api'

function MovementsPage() {
  const [lateOnly, setLateOnly] = useState(false)
  const movements = useQuery({
    queryKey: ['movements', lateOnly],
    queryFn: async () => {
      const path = lateOnly ? '/mouvements/retards' : '/mouvements'
      const { data } = await api.get(path)
      return lateOnly ? data.emprunts : data.mouvements
    },
  })

  return (
    <>
      <PageHeader title="Mouvements" description="Suivi des remises, retours et retards." />
      <div className="filter-bar">
        <button className={lateOnly ? 'tab-button' : 'tab-button selected'} onClick={() => setLateOnly(false)}>Historique</button>
        <button className={lateOnly ? 'tab-button selected' : 'tab-button'} onClick={() => setLateOnly(true)}>En retard</button>
      </div>
      <section className="panel">
        <QueryMessage loading={movements.isLoading} error={movements.error} empty={!movements.data?.length && 'Aucun mouvement à afficher.'}>
          <div className="table-wrap"><table><thead><tr><th>Client</th><th>Matériel</th><th>Magasin</th><th>Sortie prévue</th><th>Retour</th><th>État</th></tr></thead>
            <tbody>{movements.data?.map((item) => <tr key={item._id}>
              <td>{item.utilisateur?.nom}</td><td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td>
              <td>{item.magasin?.nom}</td><td>{new Date(item.dateFin).toLocaleString()}</td>
              <td>{item.dateRetourReelle ? new Date(item.dateRetourReelle).toLocaleString() : 'En cours'}</td>
              <td>{item.etatConstate || item.statut}</td>
            </tr>)}</tbody></table></div>
        </QueryMessage>
      </section>
    </>
  )
}

export default MovementsPage
