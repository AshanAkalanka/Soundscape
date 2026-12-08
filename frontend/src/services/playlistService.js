import { api } from './api'

export const playlistService = {
  async all() {
    const { data } = await api.get('/playlists')
    return data
  },
  async one(id) {
    const { data } = await api.get(`/playlists/${id}`)
    return data
  },
  async create(payload) {
    const { data } = await api.post('/playlists', payload)
    return data
  },
  async update(id, payload) {
    const { data } = await api.put(`/playlists/${id}`, payload)
    return data
  },
  async remove(id) {
    const { data } = await api.delete(`/playlists/${id}`)
    return data
  },
  async addSong(id, payload) {
    const { data } = await api.post(`/playlists/${id}/add-song`, payload)
    return data
  },
  async removeSong(id, songId) {
    const { data } = await api.delete(`/playlists/${id}/remove-song/${songId}`)
    return data
  },
}
