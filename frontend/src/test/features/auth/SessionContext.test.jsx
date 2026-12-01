import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SessionProvider } from '../../../features/auth/SessionContext'
import { useSession } from '../../../features/auth/useSession'
import api from '../../../services/api'

vi.mock('../../../services/api', () => ({
  default: { get: vi.fn(), post: vi.fn() },
}))

function SessionScreen() {
  const { user, loading, login, logout } = useSession()
  return (
    <div>
      <p>{loading ? 'Loading session' : user?.email || 'Signed out'}</p>
      <button onClick={() => login('new@example.com', 'Secret123!', true)}>Sign in</button>
      <button onClick={logout}>Sign out</button>
    </div>
  )
}

function renderSession() {
  const queryClient = new QueryClient()
  return render(
    <QueryClientProvider client={queryClient}>
      <SessionProvider><SessionScreen /></SessionProvider>
    </QueryClientProvider>,
  )
}

describe('session recovery', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
    api.get.mockReset()
    api.post.mockReset()
  })

  afterEach(cleanup)

  it('checks a saved session with the API', async () => {
    localStorage.setItem('toolshare-token', 'saved-token')
    localStorage.setItem('toolshare-user', JSON.stringify({ email: 'old@example.com' }))
    api.get.mockResolvedValue({ data: { user: { email: 'current@example.com' } } })

    renderSession()

    expect(await screen.findByText('current@example.com')).toBeInTheDocument()
    expect(api.get).toHaveBeenCalledWith('/auth/me')
  })

  it('saves a remembered login and clears the old session on logout', async () => {
    api.get.mockResolvedValue({ data: { user: { email: 'old@example.com' } } })
    api.post.mockResolvedValue({ data: { token: 'new-token', user: { email: 'new@example.com' } } })
    sessionStorage.setItem('toolshare-token', 'old-token')
    renderSession()

    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))
    await waitFor(() => expect(screen.getByText('new@example.com')).toBeInTheDocument())
    expect(localStorage.getItem('toolshare-token')).toBe('new-token')
    expect(sessionStorage.getItem('toolshare-token')).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(screen.getByText('Signed out')).toBeInTheDocument()
    expect(localStorage.getItem('toolshare-token')).toBeNull()
  })
})
