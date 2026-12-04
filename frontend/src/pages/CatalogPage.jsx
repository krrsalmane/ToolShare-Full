import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import { useStores } from '../features/stores/useStores'
import { useCatalogTools } from '../features/tools/useTools'
import { useAvailability, useMyReservations, useReservationMutations } from '../features/reservations/useReservations'
import CatalogSteps from '../features/catalog/components/CatalogSteps'
import BookingSidebar from '../features/catalog/components/BookingSidebar'

function dateInputValue(date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

function timeInputValue(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

function CatalogPage() {
  const [searchParams] = useSearchParams()
  const [now, setNow] = useState(() => new Date())
  const [storeId, setStoreId] = useState(() => searchParams.get('magasin') || '')
  const [selectedTool, setSelectedTool] = useState(null)
  const [dateDebut, setDateDebut] = useState(() => dateInputValue(new Date(now.getTime() + 3_600_000)))
  const [heureDebut, setHeureDebut] = useState(() => timeInputValue(new Date(now.getTime() + 3_600_000)))
  const [dureeHeures, setDureeHeures] = useState('4')

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(id)
  }, [])

  const stores = useStores()
  const activeStoreId = storeId || searchParams.get('magasin') || stores.data?.[0]?._id || ''
  const activeStore = stores.data?.find((store) => store._id === activeStoreId)
  const tools = useCatalogTools(activeStoreId)
  const parsedStartDate = dateDebut && heureDebut ? new Date(`${dateDebut}T${heureDebut}`) : null
  const startDate = parsedStartDate && !Number.isNaN(parsedStartDate.getTime()) ? parsedStartDate : null
  const isStartInPast = Boolean(startDate && startDate.getTime() <= now.getTime())
  const canCheckAvailability = Boolean(
    activeStoreId && selectedTool?.disponible && startDate && !isStartInPast,
  )
  const availability = useAvailability({
    storeId: activeStoreId,
    toolId: selectedTool?._id,
    dateDebut: startDate?.toISOString(),
    dureeHeures,
  }, canCheckAvailability)
  const reservations = useMyReservations()
  const { create: createReservation, cancel: cancelReservation } = useReservationMutations()

  function refreshNowAndReset() {
    setNow(new Date())
    createReservation.reset()
  }

  function submitReservation() {
    const currentNow = new Date()
    if (!startDate || startDate.getTime() <= currentNow.getTime()) {
      setNow(currentNow)
      return
    }
    createReservation.mutate({
      magasin: activeStoreId,
      materiel: selectedTool._id,
      dateDebut: startDate.toISOString(),
      dureeHeures: Number(dureeHeures),
    }, {
      onSuccess: () => setSelectedTool(null),
    })
  }

  const reservationItems = reservations.data?.reservations || []
  const upcoming = reservationItems.filter((item) => (
    item.statut === 'CONFIRMEE' && new Date(item.dateDebut).getTime() >= now.getTime()
  )).slice(0, 2)
  const endDate = startDate && new Date(startDate.getTime() + Number(dureeHeures) * 3_600_000)

  return (
    <>
      <PageHeader title="Réserver un matériel" description="Trois étapes : le lieu, l’outil, le créneau." />
      <div className="booking-layout">
        <CatalogSteps
          stores={stores}
          activeStoreId={activeStoreId}
          onSelectStore={(id) => { setStoreId(id); setSelectedTool(null); refreshNowAndReset() }}
          tools={tools}
          selectedTool={selectedTool}
          onSelectTool={(tool) => { setSelectedTool(tool); refreshNowAndReset() }}
          dateDebut={dateDebut}
          onDateChange={(value) => { setDateDebut(value); refreshNowAndReset() }}
          heureDebut={heureDebut}
          onTimeChange={(value) => { setHeureDebut(value); refreshNowAndReset() }}
          dureeHeures={dureeHeures}
          onDurationChange={(value) => { setDureeHeures(value); refreshNowAndReset() }}
          today={dateInputValue(now)}
          startDate={startDate}
          endDate={endDate}
        />
        <BookingSidebar
          selectedTool={selectedTool}
          activeStore={activeStore}
          startDate={startDate}
          endDate={endDate}
          heureDebut={heureDebut}
          dureeHeures={dureeHeures}
          isStartInPast={isStartInPast}
          availability={availability}
          createReservation={createReservation}
          onSubmit={submitReservation}
          reservations={reservations}
          upcoming={upcoming}
          cancelReservation={cancelReservation}
        />
      </div>
    </>
  )
}

export default CatalogPage
