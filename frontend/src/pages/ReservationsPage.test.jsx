import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import ReservationsPage from './ReservationsPage'
import api from '../services/api'

vi.mock('../services/api', () => ({
  default: { get: vi.fn(), patch: vi.fn() },
  getErrorMessage: (error) => error.message,
}))

vi.mock('../features/auth/useSession', () => ({
  useSession: () => ({ user: { role: 'GESTIONNAIRE', magasin: 'store-1' } }),
}))

describe('manager reservation actions', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: { reservations: [{
      _id: 'reservation-1',
      statut: 'EN_COURS',
      dateDebut: '2026-12-01T09:00:00.000Z',
      dateFin: '2026-12-01T11:00:00.000Z',
      materiel: { nom: 'Perceuse', reference: 'OUT-01' },
      utilisateur: { nom: 'Samira', email: 'samira@example.com' },
      magasin: { nom: 'Magasin Centre' },
    }] } })
    api.patch.mockResolvedValue({ data: { reservation: { statut: 'TERMINEE' } } })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('records a returned tool and its observed condition', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter><ReservationsPage /></MemoryRouter>
      </QueryClientProvider>,
    )

    fireEvent.click(await screen.findByRole('button', { name: 'Enregistrer le retour' }))

    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/reservations/reservation-1/retour', { etatConstate: 'BON' }))
  })
})
