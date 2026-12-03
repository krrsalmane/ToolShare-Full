import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProfilePage from '../../pages/ProfilePage'
import api from '../../services/api'

const { updateUserMock } = vi.hoisted(() => ({ updateUserMock: vi.fn() }))

vi.mock('../../services/api', () => ({
  default: { patch: vi.fn() },
  getErrorMessage: (error) => error.response?.data?.message || error.message,
}))

vi.mock('../../features/auth/useSession', () => ({
  useSession: () => ({
    user: { _id: 'user-1', nom: 'Nadia', email: 'nadia@example.com', role: 'UTILISATEUR' },
    updateUser: updateUserMock,
  }),
}))

describe('profile page', () => {
  beforeEach(() => {
    api.patch.mockReset()
    updateUserMock.mockReset()
  })

  afterEach(cleanup)

  it('updates profile name and email', async () => {
    const updatedUser = { _id: 'user-1', nom: 'Nadia B', email: 'nadia.b@example.com', role: 'UTILISATEUR' }
    api.patch.mockResolvedValue({ data: { user: updatedUser } })

    render(<ProfilePage />)
    fireEvent.change(screen.getByLabelText('Nom'), { target: { value: 'Nadia B' } })
    fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'nadia.b@example.com' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enregistrer' }))

    await waitFor(() => expect(api.patch).toHaveBeenCalledWith('/auth/me', {
      nom: 'Nadia B',
      email: 'nadia.b@example.com',
    }))
    expect(updateUserMock).toHaveBeenCalledWith(updatedUser)
    expect(await screen.findByText('Profil mis à jour.')).toBeInTheDocument()
  })

  it('validates password confirmation before calling API', async () => {
    render(<ProfilePage />)
    fireEvent.change(screen.getByLabelText('Mot de passe actuel'), { target: { value: 'OldPass123' } })
    fireEvent.change(screen.getByLabelText('Nouveau mot de passe (8 caractères min.)'), { target: { value: 'NewPass123' } })
    fireEvent.change(screen.getByLabelText('Confirmer le nouveau mot de passe'), { target: { value: 'Mismatch1' } })
    fireEvent.submit(screen.getByRole('button', { name: 'Modifier le mot de passe' }).closest('form'))

    expect(await screen.findByText('Les nouveaux mots de passe ne correspondent pas.')).toBeInTheDocument()
    expect(api.patch).not.toHaveBeenCalled()
  })
})
