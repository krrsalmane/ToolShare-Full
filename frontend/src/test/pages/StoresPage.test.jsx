import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import StoresPage from '../../pages/StoresPage'
import api from '../../services/api'

vi.mock('../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
  getErrorMessage: (error) => error.message,
}))

describe('admin store management', () => {
  beforeEach(() => {
    api.get.mockResolvedValue({ data: { magasins: [] } })
    api.post.mockResolvedValue({ data: { magasin: { _id: 'store-1' } } })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('creates a store with its name and location', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter><StoresPage /></MemoryRouter>
      </QueryClientProvider>,
    )

    fireEvent.change(screen.getByPlaceholderText('Nom du magasin'), { target: { value: 'Magasin Centre' } })
    fireEvent.change(screen.getByPlaceholderText('Localisation'), { target: { value: 'Safi' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/magasins', { nom: 'Magasin Centre', localisation: 'Safi' }))
  })
})
