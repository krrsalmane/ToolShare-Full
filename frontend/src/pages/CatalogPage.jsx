import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router-dom'
import { useState } from 'react'
import PageHeader from '../components/PageHeader'
import QueryMessage from '../components/QueryMessage'
import api, { getErrorMessage } from '../services/api'

function toLocalDateTime(date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

function CatalogPage() {
  const client = useQueryClient()
  const [searchParams] = useSearchParams()
  const [storeId, setStoreId] = useState(() => searchParams.get('magasin') || '')
  const [selectedTool, setSelectedTool] = useState(null)
  const [dateDebut, setDateDebut] = useState(() => toLocalDateTime(new Date(Date.now() + 3_600_000)))
  const [dureeHeures, setDureeHeures] = useState(2)
  const [availability, setAvailability] = useState(null)
  const stores = useQuery({ queryKey: ['stores'], queryFn: async () => (await api.get('/magasins')).data.magasins })
  const tools = useQuery({
    queryKey: ['catalog', storeId],
    queryFn: async () => (await api.get('/materiels', { params: { magasin: storeId, disponible: true } })).data.materiels,
    enabled: Boolean(storeId),
  })
  const checkAvailability = useMutation({
    mutationFn: async () => (await api.get('/reservations/disponibilite', { params: {
      magasin: storeId, materiel: selectedTool._id, dateDebut: new Date(dateDebut).toISOString(), dureeHeures,
    } })).data,
    onSuccess: setAvailability,
  })
  const createReservation = useMutation({
    mutationFn: () => api.post('/reservations', {
      magasin: storeId, materiel: selectedTool._id, dateDebut: new Date(dateDebut).toISOString(), dureeHeures: Number(dureeHeures),
    }),
    onSuccess: () => {
      setSelectedTool(null)
      setAvailability(null)
      client.invalidateQueries({ queryKey: ['my-reservations'] })
      client.invalidateQueries({ queryKey: ['catalog'] })
    },
  })

  function chooseTool(tool) {
    setSelectedTool(tool)
    setAvailability(null)
  }

  return (
    <>
      <PageHeader title="Catalogue de matériel" description="Choisissez un magasin et vérifiez un créneau avant de réserver." />
      <section className="panel filter-bar">
        <label>Magasin<select value={storeId} onChange={(e) => { setStoreId(e.target.value); setSelectedTool(null) }}>
          <option value="">Choisir un magasin</option>{stores.data?.map((store) => <option key={store._id} value={store._id}>{store.nom}</option>)}
        </select></label>
      </section>

      {selectedTool && <section className="panel booking-panel">
        <div className="booking-heading"><div><h2>Réserver {selectedTool.nom}</h2><p>{selectedTool.reference}</p></div>
          <button className="small-button" onClick={() => chooseTool(null)}>Fermer</button></div>
        <div className="booking-fields">
          <label>Date et heure<input type="datetime-local" value={dateDebut} onChange={(e) => { setDateDebut(e.target.value); setAvailability(null) }} /></label>
          <label>Durée (heures)<input type="number" min="0.5" step="0.5" value={dureeHeures} onChange={(e) => { setDureeHeures(e.target.value); setAvailability(null) }} /></label>
          <button className="secondary-button" disabled={checkAvailability.isPending} onClick={() => checkAvailability.mutate()}>Vérifier la disponibilité</button>
          {availability && <span className={availability.disponible ? 'badge green' : 'badge red'}>{availability.disponible ? 'Créneau disponible' : 'Créneau déjà réservé'}</span>}
          {availability?.disponible && <button className="primary-button" disabled={createReservation.isPending} onClick={() => createReservation.mutate()}>Confirmer la réservation</button>}
        </div>
        {(checkAvailability.error || createReservation.error) && <p className="form-error">{getErrorMessage(checkAvailability.error || createReservation.error)}</p>}
        {createReservation.isSuccess && <p className="success-message">Réservation confirmée.</p>}
      </section>}

      <section className="tool-grid">
        {!storeId ? <p className="notice">Choisissez un magasin pour voir son matériel.</p> : (
          <QueryMessage loading={tools.isLoading} error={tools.error} empty={!tools.data?.length && 'Aucun matériel disponible dans ce magasin.'}>
            {tools.data?.map((tool) => <article className="tool-card" key={tool._id}>
              <span className="tool-icon">↗</span><p className="tool-reference">{tool.reference}</p>
              <h2>{tool.nom}</h2><p>{tool.description || 'Matériel professionnel disponible à la réservation.'}</p>
              <div className="tool-card-actions">
                <Link className="small-button" to={`/catalog/${tool._id}`}>Détails</Link>
                <button className="primary-button" onClick={() => chooseTool(tool)}>Réserver</button>
              </div>
            </article>)}
          </QueryMessage>
        )}
      </section>
    </>
  )
}

export default CatalogPage
