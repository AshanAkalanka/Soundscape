import { api } from './api'

export const favoriteService = {
  async all() {
    const { data } = await api.get('/favorites')
    return data
  },
  async add(payload) {
    const { data } = await api.post('/favorites', payload)
    return data
  },
  async remove(id) {
    const { data } = await api.delete(`/favorites/${id}`)
    return data
  },
}
