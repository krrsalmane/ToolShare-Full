import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import CatalogPage from './CatalogPage'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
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

describe('client catalogue reservations', () => {
  beforeEach(() => {
    api.get.mockImplementation((path) => {
      if (path === '/magasins') return Promise.resolve({ data: { magasins: [{ _id: 'store-1', nom: 'Magasin Centre' }] } })
      if (path === '/materiels') return Promise.resolve({ data: { materiels: [{ _id: 'tool-1', reference: 'OUT-01', nom: 'Perceuse', disponible: true }] } })
      if (path === '/reservations/disponibilite') return Promise.resolve({ data: { disponible: true } })
      throw new Error(`API inattendue : ${path}`)
    })
    api.post.mockResolvedValue({ data: { reservation: { _id: 'reservation-1' } } })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('checks availability and sends a reservation to the API', async () => {
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Réserver' }))
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmer la réservation' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/reservations', expect.objectContaining({
      magasin: 'store-1', materiel: 'tool-1', dureeHeures: 2,
    })))
  })

  it('shows a conflict and does not create a reservation for an occupied time', async () => {
    api.get.mockImplementation((path) => {
      if (path === '/magasins') return Promise.resolve({ data: { magasins: [{ _id: 'store-1', nom: 'Magasin Centre' }] } })
      if (path === '/materiels') return Promise.resolve({ data: { materiels: [{ _id: 'tool-1', reference: 'OUT-01', nom: 'Perceuse', disponible: true }] } })
      if (path === '/reservations/disponibilite') return Promise.resolve({ data: { disponible: false } })
      throw new Error(`API inattendue : ${path}`)
    })
    renderPage()
    fireEvent.click(await screen.findByRole('button', { name: 'Réserver' }))
    fireEvent.click(screen.getByRole('button', { name: 'Vérifier la disponibilité' }))

    expect(await screen.findByText('Créneau déjà réservé')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Confirmer la réservation' })).not.toBeInTheDocument()
    expect(api.post).not.toHaveBeenCalled()
  })
})
