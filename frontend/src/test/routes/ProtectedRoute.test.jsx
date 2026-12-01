import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import ProtectedRoute from '../../routes/ProtectedRoute'

const { session } = vi.hoisted(() => ({ session: { user: null, loading: false } }))

vi.mock('../../features/auth/useSession', () => ({
  useSession: () => session,
}))

function renderRoute(path = '/private') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/login" element={<p>Login screen</p>} />
        <Route path="/" element={<p>Home screen</p>} />
        <Route element={<ProtectedRoute roles={['ADMIN']} />}>
          <Route path="/private" element={<p>Private screen</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )
}

describe('protected routes', () => {
  afterEach(() => {
    cleanup()
    session.user = null
    session.loading = false
  })

  it('redirects a signed-out visitor to login', () => {
    renderRoute()
    expect(screen.getByText('Login screen')).toBeInTheDocument()
  })

  it('redirects a signed-in user with the wrong role home', () => {
    session.user = { role: 'UTILISATEUR' }
    renderRoute()
    expect(screen.getByText('Home screen')).toBeInTheDocument()
  })

  it('shows the page to a user with the allowed role', () => {
    session.user = { role: 'ADMIN' }
    renderRoute()
    expect(screen.getByText('Private screen')).toBeInTheDocument()
  })
})
