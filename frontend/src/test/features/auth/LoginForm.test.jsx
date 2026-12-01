import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import LoginForm from '../../../features/auth/LoginForm'

const { loginMock } = vi.hoisted(() => ({ loginMock: vi.fn() }))

vi.mock('../../../features/auth/useSession', () => ({
  useSession: () => ({ login: loginMock }),
}))

describe('LoginForm', () => {
  afterEach(cleanup)
  beforeEach(() => loginMock.mockReset())

  it('sends the entered email and password to the session', async () => {
    loginMock.mockResolvedValue({ role: 'UTILISATEUR' })
    render(<MemoryRouter><LoginForm /></MemoryRouter>)

    fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'client@example.com' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'Secret123!' } })
    fireEvent.click(screen.getByRole('button', { name: 'Se connecter' }))

    await waitFor(() => expect(loginMock).toHaveBeenCalledWith('client@example.com', 'Secret123!', false))
  })

  it('shows the API error when login is rejected', async () => {
    loginMock.mockRejectedValueOnce(new Error('Email ou mot de passe incorrect'))
    render(<MemoryRouter><LoginForm /></MemoryRouter>)

    fireEvent.change(screen.getByLabelText('Adresse e-mail'), { target: { value: 'client@example.com' } })
    fireEvent.change(screen.getByLabelText('Mot de passe'), { target: { value: 'wrong-pass' } })
    await act(async () => {
      fireEvent.submit(screen.getByRole('button', { name: 'Se connecter' }).closest('form'))
    })

    expect(screen.getByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect')
  })
})
