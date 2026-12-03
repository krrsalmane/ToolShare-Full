import { useEffect, useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import { useSession } from '../features/auth/useSession'
import { ROLES } from '../utils/roles'
import { useMovements } from '../features/movements/useMovements'
import { useStores } from '../features/stores/useStores'
import { getConditionMeta } from '../utils/labels'

function MovementsPage() {
  const { user } = useSession()
  const isAdmin = user.role === ROLES.ADMIN
  const [lateOnly, setLateOnly] = useState(false)
  const [storeId, setStoreId] = useState('')
  const [now, setNow] = useState(() => Date.now())
  const stores = useStores({ enabled: isAdmin })
  const movements = useMovements(lateOnly, isAdmin ? storeId : '')

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  function renderStatus(item) {
    const isLate = item.statut === 'EN_COURS' && new Date(item.dateFin).getTime() < now
    if (isLate) return <span className="badge red">En retard</span>
    if (item.statut === 'EN_COURS') return <span className="badge amber">En cours</span>
    const condition = getConditionMeta(item.etatConstate)
    if (condition) return <span className={condition.badgeClass}>{condition.label}</span>
    return <span className="badge gray">{item.statut}</span>
  }

  return (
    <>
      <PageHeader title="Mouvements" description="Suivi des remises, retours et retards." />
      <div className="filter-bar">
        <button className={lateOnly ? 'tab-button' : 'tab-button selected'} onClick={() => setLateOnly(false)}>Historique</button>
        <button className={lateOnly ? 'tab-button selected' : 'tab-button'} onClick={() => setLateOnly(true)}>En retard</button>
        {isAdmin && (
          <label>
            Magasin
            <select value={storeId} onChange={(e) => setStoreId(e.target.value)}>
              <option value="">Tous les magasins</option>
              {stores.data?.map((store) => <option key={store._id} value={store._id}>{store.nom}</option>)}
            </select>
          </label>
        )}
      </div>
      <section className="panel">
        <QueryMessage loading={movements.isLoading} error={movements.error} empty={!movements.data?.length && 'Aucun mouvement à afficher.'}>
          <div className="table-wrap"><table><thead><tr><th>Client</th><th>Matériel</th><th>Magasin</th><th>Sortie réelle</th><th>Fin prévue</th><th>Retour réel</th><th>État</th></tr></thead>
            <tbody>{movements.data?.map((item) => <tr key={item._id}>
              <td>{item.utilisateur?.nom}<small>{item.utilisateur?.email}</small></td>
              <td>{item.materiel?.nom}<small>{item.materiel?.reference}</small></td>
              <td>{item.magasin?.nom || '—'}</td>
              <td>{item.dateSortieReelle ? new Date(item.dateSortieReelle).toLocaleString() : '—'}</td>
              <td>{new Date(item.dateFin).toLocaleString()}</td>
              <td>{item.dateRetourReelle ? new Date(item.dateRetourReelle).toLocaleString() : 'En cours'}</td>
              <td>{renderStatus(item)}</td>
            </tr>)}</tbody></table></div>
        </QueryMessage>
      </section>
    </>
  )
}

export default MovementsPage
