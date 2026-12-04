import { Link } from 'react-router-dom'
import { getErrorMessage } from '../../../services/api'
import QueryMessage from '../../../components/QueryMessage'

function BookingSidebar({
  selectedTool,
  activeStore,
  startDate,
  endDate,
  heureDebut,
  dureeHeures,
  isStartInPast,
  availability,
  createReservation,
  onSubmit,
  reservations,
  upcoming,
  cancelReservation,
}) {
  const spansMultipleDays = Boolean(startDate && endDate && startDate.toDateString() !== endDate.toDateString())

  return (
    <aside className="booking-side">
      <section className="booking-summary">
        <h2>Votre réservation</h2>
        {selectedTool ? <>
          <strong>{selectedTool.nom}</strong>
          <p>{activeStore?.nom}{activeStore?.localisation ? `, ${activeStore.localisation}` : ''}</p>
          <div className="summary-date">
            {startDate ? (
              <>
                {startDate.toLocaleDateString()}
                {spansMultipleDays ? ` → ${endDate.toLocaleDateString()}` : ''}
                <br />
                {heureDebut} → {endDate?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({dureeHeures} h)
              </>
            ) : 'Date ou heure invalide'}
          </div>
          {(!startDate || isStartInPast) && (
            <p className="availability-message unavailable">Choisissez une date et une heure à venir.</p>
          )}
          {!isStartInPast && startDate && availability.isLoading && (
            <p className="availability-message">Vérification du créneau…</p>
          )}
          {!isStartInPast && startDate && availability.data && (
            <p className={availability.data.disponible ? 'availability-message available' : 'availability-message unavailable'}>
              {availability.data.disponible ? '✓ Créneau disponible' : 'Créneau déjà réservé'}
            </p>
          )}
          {availability.error && <p className="form-error">{getErrorMessage(availability.error)}</p>}
          {createReservation.error && <p className="form-error">{getErrorMessage(createReservation.error)}</p>}
          {createReservation.isSuccess ? <p className="availability-message available">Réservation confirmée</p> : (
            <form onSubmit={(event) => { event.preventDefault(); onSubmit() }}>
              <button type="submit" className="confirm-booking-button" disabled={isStartInPast || !availability.data?.disponible || createReservation.isPending}>
                {createReservation.isPending ? 'Confirmation…' : 'Confirmer la réservation'}
              </button>
            </form>
          )}
        </> : <p className="summary-placeholder">
          {createReservation.isSuccess
            ? 'Réservation confirmée. Sélectionnez un autre matériel pour réserver à nouveau.'
            : 'Sélectionnez un magasin et un matériel pour continuer.'}
        </p>}
      </section>

      <section className="upcoming-bookings">
        <div className="upcoming-header">
          <h2>À venir</h2>
          <Link to="/my-reservations" className="upcoming-all-link">Voir tout</Link>
        </div>
        <QueryMessage loading={reservations.isLoading} error={reservations.error} empty={!upcoming.length && 'Aucune réservation à venir.'}>
          {upcoming.map((item) => (
            <article className="upcoming-card" key={item._id}>
              <div><strong>{item.materiel?.nom}</strong><small>{item.magasin?.nom} · {new Date(item.dateDebut).toLocaleString()}</small></div>
              <button disabled={cancelReservation.isPending} onClick={() => cancelReservation.mutate(item._id)}>Annuler</button>
            </article>
          ))}
          {cancelReservation.error && <p className="form-error">{getErrorMessage(cancelReservation.error)}</p>}
        </QueryMessage>
      </section>
    </aside>
  )
}

export default BookingSidebar
