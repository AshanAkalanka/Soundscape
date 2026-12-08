import { api } from './api'

export const musicService = {
  async search(q) {
    const { data } = await api.get('/music/search', { params: { q } })
    return data
  },
  async catalog() {
    const { data } = await api.get('/music/catalog')
    return data
  },
  async popular(limit = 100, language = 'en') {
    const { data } = await api.get('/music/popular', { params: { limit, language } })
    return data
  },
  async track(id) {
    const { data } = await api.get(`/music/track/${id}`)
    return data
  },
  async artist(id) {
    const { data } = await api.get(`/music/artist/${id}`)
    return data
  },
  async album(id) {
    const { data } = await api.get(`/music/album/${id}`)
    return data
  },
  async newReleases() {
    const { data } = await api.get('/music/new-releases')
    return data
  },
  async recommendations(genres = 'pop,r-n-b,indie', limit = 12) {
    const { data } = await api.get('/music/recommendations', { params: { genres, limit } })
    return data
  },
  async suggest(q) {
    const { data } = await api.get('/music/suggest', { params: { q } })
    return data
  },
}
