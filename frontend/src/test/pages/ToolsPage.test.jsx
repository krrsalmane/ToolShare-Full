import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import ToolsPage from '../../pages/ToolsPage'
import api from '../../services/api'

const { session } = vi.hoisted(() => ({ session: { user: { role: 'GESTIONNAIRE', magasin: 'store-1' } } }))

vi.mock('../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
  getErrorMessage: (error) => error.response?.data?.message || error.message,
}))

vi.mock('../../features/auth/useSession', () => ({
  useSession: () => session,
}))

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><ToolsPage /></MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('tools management page', () => {
  beforeEach(() => {
    session.user = { role: 'GESTIONNAIRE', magasin: 'store-1' }
    api.get.mockImplementation((path) => {
      if (path === '/magasins/store-1') return Promise.resolve({ data: { magasin: { _id: 'store-1', nom: 'Magasin Centre' } } })
      if (path === '/magasins') return Promise.resolve({ data: { magasins: [{ _id: 'store-1', nom: 'Magasin Centre', actif: true }] } })
      if (path === '/materiels') return Promise.resolve({ data: { materiels: [], pagination: { page: 1, limit: 20, total: 0, pages: 0 } } })
      throw new Error(`Unexpected API request: ${path}`)
    })
    api.post.mockResolvedValue({ data: { materiel: { _id: 'tool-1' } } })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('shows manager store name and creates a tool', async () => {
    renderPage()

    expect(await screen.findByText('Gestion du stock de Magasin Centre.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Référence'), { target: { value: 'OUT-01' } })
    fireEvent.change(screen.getByLabelText('Nom du matériel'), { target: { value: 'Perceuse' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/materiels', {
      reference: 'OUT-01',
      nom: 'Perceuse',
      description: '',
    }))
  })

  it('allows admin to choose a store when creating a tool', async () => {
    session.user = { role: 'ADMIN', magasin: null }
    renderPage()

    const storeSelect = await screen.findByLabelText('Magasin', { selector: 'select' })
    await screen.findAllByRole('option', { name: 'Magasin Centre' })
    fireEvent.change(storeSelect, { target: { value: 'store-1' } })
    fireEvent.change(screen.getByLabelText('Référence'), { target: { value: 'OUT-02' } })
    fireEvent.change(screen.getByLabelText('Nom du matériel'), { target: { value: 'Ponceuse' } })
    fireEvent.click(screen.getByRole('button', { name: 'Ajouter' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/materiels', {
      reference: 'OUT-02',
      nom: 'Ponceuse',
      description: '',
      magasin: 'store-1',
    }))
  })
})
