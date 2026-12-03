import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ClientsPage from '../../pages/ClientsPage'
import api from '../../services/api'

vi.mock('../../services/api', () => ({
  default: { post: vi.fn() },
  getErrorMessage: (error) => error.response?.data?.message || error.message,
}))

describe('manager client creation page', () => {
  beforeEach(() => {
    api.post.mockResolvedValue({
      data: { user: { _id: 'client-1', nom: 'Youssef', email: 'youssef@example.com', role: 'UTILISATEUR' } },
    })
  })

  afterEach(() => {
    cleanup()
    vi.clearAllMocks()
  })

  it('creates a client account with UTILISATEUR role', async () => {
    const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
    render(
      <QueryClientProvider client={queryClient}>
        <ClientsPage />
      </QueryClientProvider>,
    )

    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Youssef' } })
    fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'youssef@example.com' } })
    fireEvent.change(screen.getByLabelText(/Mot de passe/), { target: { value: 'Secret123!' } })
    fireEvent.click(screen.getByRole('button', { name: 'Créer le compte' }))

    await waitFor(() => expect(api.post).toHaveBeenCalledWith('/users', {
      nom: 'Youssef',
      email: 'youssef@example.com',
      motDePasse: 'Secret123!',
      role: 'UTILISATEUR',
    }))
    expect(await screen.findByText(/Compte client créé pour Youssef/)).toBeInTheDocument()
  })
})
