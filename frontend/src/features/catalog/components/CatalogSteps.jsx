import { Link } from 'react-router-dom'
import QueryMessage from '../../../components/QueryMessage'

function CatalogSteps({
  stores,
  activeStoreId,
  onSelectStore,
  tools,
  selectedTool,
  onSelectTool,
  dateDebut,
  onDateChange,
  heureDebut,
  onTimeChange,
  dureeHeures,
  onDurationChange,
  today,
  startDate,
  endDate,
}) {
  return (
    <div className="booking-steps">
      <section className="booking-step">
        <h2><span>1.</span> Magasin</h2>
        <QueryMessage loading={stores.isLoading} error={stores.error} empty={!stores.data?.length && 'Aucun magasin disponible.'}>
          <div className="store-choice-list">
            {stores.data?.map((store) => (
              <button type="button" key={store._id} className={`store-choice ${activeStoreId === store._id ? 'selected' : ''}`}
                aria-pressed={activeStoreId === store._id} onClick={() => onSelectStore(store._id)}>
                <strong>{store.nom}</strong>
                <small>{store.localisation || 'Magasin ToolShare'}</small>
              </button>
            ))}
          </div>
        </QueryMessage>
      </section>

      <section className="booking-step">
        <h2><span>2.</span> Matériel</h2>
        {!activeStoreId ? <p className="notice">Choisissez un magasin pour afficher le matériel.</p> : (
          <QueryMessage loading={tools.isLoading} error={tools.error} empty={!tools.data?.length && 'Aucun matériel dans ce magasin.'}>
            <div className="tool-choice-list">
              {tools.data?.map((tool) => (
                <div key={tool._id} className={`tool-choice-row ${selectedTool?._id === tool._id ? 'selected' : ''}`}>
                  <button type="button" className={`tool-choice ${selectedTool?._id === tool._id ? 'selected' : ''}`}
                    aria-pressed={selectedTool?._id === tool._id} disabled={!tool.disponible} onClick={() => onSelectTool(tool)}>
                    <span className="tool-choice-mark">{selectedTool?._id === tool._id ? '●' : '○'}</span>
                    <span className="tool-choice-icon">⌁</span>
                    <span className="tool-choice-name"><strong>{tool.nom}</strong><small>{tool.reference}</small></span>
                    <span className={tool.disponible ? 'tool-availability available' : 'tool-availability'}>
                      {tool.disponible ? 'Disponible' : 'Indisponible'}
                    </span>
                  </button>
                  <Link className="tool-choice-detail-link" to={`/catalog/${tool._id}`}>Détails</Link>
                </div>
              ))}
            </div>
          </QueryMessage>
        )}
      </section>

      <section className="booking-step">
        <h2><span>3.</span> Créneau</h2>
        <div className="booking-time-panel">
          <label>Date<input type="date" min={today} value={dateDebut} onChange={(event) => onDateChange(event.target.value)} /></label>
          <label>Début<input type="time" value={heureDebut} onChange={(event) => onTimeChange(event.target.value)} /></label>
          <label>Durée<select value={dureeHeures} onChange={(event) => onDurationChange(event.target.value)}>
            <option value="2">2 heures</option><option value="4">4 heures</option>
            <option value="8">8 heures</option><option value="24">1 jour</option>
          </select></label>
          {startDate && endDate && <p className="booking-time-hint">
            {startDate.toLocaleString()} — {startDate.toDateString() === endDate.toDateString()
              ? endDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              : endDate.toLocaleString()}
          </p>}
        </div>
      </section>
    </div>
  )
}

export default CatalogSteps
