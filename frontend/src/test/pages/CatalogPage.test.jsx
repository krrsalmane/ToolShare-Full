import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CatalogPage from '../../pages/CatalogPage'
import api from '../../services/api'

vi.mock('../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
  getErrorMessage: (error) => error.message,
}))

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/catalog?magasin=store-1']}>
        <CatalogPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('client booking page', () => {
  beforeEach(() => {
    api.get.mockImplementation((path) => {
      if (path === '/magasins') return Promise.resolve({ data: { magasins: [{ _id: 'store-1', nom: 'Magasin Centre', localisation: 'Safi' }] } })
      if (path === '/materiels') return Promise.resolve({ data: { materiels: [{ _id: 'tool-1', reference: 'OUT-01', nom: 'Perceuse', disponible: true }] } })
      if (path === '/reservations/disponibilite') return Promise.resolve({ data: { disponible: true } })
      if (path === '/reservations/mes-reservations') return Promise.resolve({ data: { reservations: [] } })
      throw new Error(`Unexpected API request: ${path}`)
    })
    api.post.mockResolvedValue({ data: { reservation: { _id: 'reservation-1' } } })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('checks a time slot and confirms a reservation', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /Perceuse/ }))
    fireEvent.submit((await screen.findByRole('button', { name: 'Confirmer la réservation' })).closest('form'))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/reservations', expect.objectContaining({
      magasin: 'store-1', materiel: 'tool-1', dureeHeures: 4,
    })))
  })

  it('does not allow a reservation when the selected time is occupied', async () => {
    api.get.mockImplementation((path) => {
      if (path === '/magasins') return Promise.resolve({ data: { magasins: [{ _id: 'store-1', nom: 'Magasin Centre' }] } })
      if (path === '/materiels') return Promise.resolve({ data: { materiels: [{ _id: 'tool-1', reference: 'OUT-01', nom: 'Perceuse', disponible: true }] } })
      if (path === '/reservations/disponibilite') return Promise.resolve({ data: { disponible: false } })
      if (path === '/reservations/mes-reservations') return Promise.resolve({ data: { reservations: [] } })
      throw new Error(`Unexpected API request: ${path}`)
    })
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: /Perceuse/ }))

    expect(await screen.findByText('Créneau déjà réservé')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmer la réservation' })).toBeDisabled()
    expect(api.post).not.toHaveBeenCalled()
  })
})
