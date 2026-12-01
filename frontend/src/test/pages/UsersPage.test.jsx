import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import UsersPage from '../../pages/UsersPage'
import api from '../../services/api'

vi.mock('../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
  getErrorMessage: (error) => error.response?.data?.message || error.message,
}))

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><UsersPage /></MemoryRouter>
    </QueryClientProvider>,
  )
}

describe('admin user management', () => {
  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('creates a manager assigned to a store', async () => {
    api.get.mockImplementation((path) => Promise.resolve({ data: path === '/magasins'
      ? { magasins: [{ _id: 'store-1', nom: 'Centre', actif: true }] }
      : { users: [] } }))
    api.post.mockResolvedValue({ data: { user: { _id: 'manager-1' } } })

    renderPage()
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Nadia' } })
    fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'nadia@example.com' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'Secret123!' } })
    fireEvent.change(screen.getByLabelText('Rôle'), { target: { value: 'GESTIONNAIRE' } })
    await screen.findByRole('option', { name: 'Centre' })
    const storeSelect = await screen.findByRole('combobox', { name: 'Magasin' })
    fireEvent.change(storeSelect, { target: { value: 'store-1' } })
    expect(storeSelect).toHaveValue('store-1')
    fireEvent.submit(screen.getByRole('button', { name: 'Créer le compte' }).closest('form'))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/users', {
      nom: 'Nadia', email: 'nadia@example.com', motDePasse: 'Secret123!', role: 'GESTIONNAIRE', magasin: 'store-1',
    }))
  })

  it('assigns an existing manager to a different store', async () => {
    api.get.mockImplementation((path) => Promise.resolve({ data: path === '/magasins'
      ? { magasins: [
        { _id: 'store-1', nom: 'Centre', actif: true },
        { _id: 'store-2', nom: 'Nord', actif: true },
      ] }
      : { users: [{ _id: 'manager-1', nom: 'Nadia', email: 'nadia@example.com', role: 'GESTIONNAIRE', magasin: 'store-1', actif: true }] } }))
    api.patch.mockResolvedValue({ data: {} })

    renderPage()
    fireEvent.change(await screen.findByRole('combobox', { name: 'Magasin de Nadia' }), { target: { value: 'store-2' } })

    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/admin/gestionnaires/manager-1/magasin', { magasin: 'store-2' }))
  })

  it('shows an API permission error when account creation is rejected', async () => {
    api.get.mockResolvedValue({ data: { magasins: [], users: [] } })
    api.post.mockRejectedValue({ response: { data: { message: 'Access denied' } } })

    renderPage()
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Client' } })
    fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'client@example.com' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'Secret123!' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Créer le compte' }).closest('form'))

    expect(await screen.findByText('Access denied')).toBeInTheDocument()
  })
})
