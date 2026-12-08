import { api } from './api'

export const authService = {
  async login(credentials) {
    const { data } = await api.post('/auth/login', credentials)
    return data
  },
  async register(payload) {
    const { data } = await api.post('/auth/register', payload)
    return data
  },
  async profile() {
    const { data } = await api.get('/auth/profile')
    return data
  },
  async updateProfile(payload) {
    const { data } = await api.put('/auth/profile', payload)
    return data
  },
  async changePassword(payload) {
    const { data } = await api.put('/auth/change-password', payload)
    return data
  },
}
