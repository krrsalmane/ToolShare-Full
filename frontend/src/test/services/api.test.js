import { afterEach, describe, expect, it } from 'vitest'
import api, { getErrorMessage } from '../../services/api'

const originalAdapter = api.defaults.adapter

afterEach(() => {
  api.defaults.adapter = originalAdapter
  localStorage.clear()
  sessionStorage.clear()
})

describe('API client', () => {
  it('adds the saved token to requests', async () => {
    localStorage.setItem('toolshare-token', 'my-token')
    let request
    api.defaults.adapter = async (config) => {
      request = config
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
    }

    await api.get('/private')

    expect(request.headers.Authorization).toBe('Bearer my-token')
  })

  it('clears saved sessions after a 401 response', async () => {
    localStorage.setItem('toolshare-token', 'expired-token')
    localStorage.setItem('toolshare-user', '{"email":"client@example.com"}')
    sessionStorage.setItem('toolshare-token', 'older-token')
    let unauthorizedEvents = 0
    const onUnauthorized = () => { unauthorizedEvents += 1 }
    window.addEventListener('toolshare:unauthorized', onUnauthorized)
    api.defaults.adapter = async (config) => Promise.reject(Object.assign(new Error('Unauthorized'), {
      config,
      response: { status: 401, data: { message: 'Unauthorized' }, config },
    }))

    try {
      await expect(api.get('/private')).rejects.toThrow('Unauthorized')
      expect(localStorage.getItem('toolshare-token')).toBeNull()
      expect(localStorage.getItem('toolshare-user')).toBeNull()
      expect(sessionStorage.getItem('toolshare-token')).toBeNull()
      expect(unauthorizedEvents).toBe(1)
    } finally {
      window.removeEventListener('toolshare:unauthorized', onUnauthorized)
    }
  })

  it('shows a useful message for a 403 response', () => {
    expect(getErrorMessage({ response: { data: { message: 'Access denied' } } })).toBe('Access denied')
  })
})
