import { api } from './api'

export const aiService = {
  async chat(message) {
    const { data } = await api.post('/ai/chat', { message })
    return data
  },
  async detectMood(text) {
    const { data } = await api.post('/ai/mood', { text })
    return data
  },
  async recommend(prompt) {
    const { data } = await api.post('/ai/recommend', { prompt })
    return data
  },
  async generatePlaylist(mood) {
    const { data } = await api.post('/ai/generate-playlist', { mood })
    return data
  },
}
