import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { playlistService } from '../services/playlistService'
import { trackPayload } from '../utils/normalizers'
import { useAuth } from './AuthContext'

const PlaylistsContext = createContext(null)

export const PlaylistsProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [playlists, setPlaylists] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadPlaylists = async () => {
    if (!isAuthenticated) return
    setLoading(true)
    setError('')
    try {
      setPlaylists(await playlistService.all())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPlaylists()
  }, [isAuthenticated])

  const createPlaylist = async (payload) => {
    const playlist = await playlistService.create(payload)
    setPlaylists((items) => [playlist, ...items])
    return playlist
  }

  const updatePlaylist = async (id, payload) => {
    const updated = await playlistService.update(id, payload)
    setPlaylists((items) => items.map((item) => (item._id === id ? updated : item)))
    return updated
  }

  const addSongToPlaylist = async (playlistId, track) => {
    const updated = await playlistService.addSong(playlistId, trackPayload(track))
    setPlaylists((items) => items.map((item) => (item._id === playlistId ? updated : item)))
    return updated
  }

  const removeSongFromPlaylist = async (playlistId, songId) => {
    const updated = await playlistService.removeSong(playlistId, songId)
    setPlaylists((items) => items.map((item) => (item._id === playlistId ? updated : item)))
    return updated
  }

  const value = useMemo(
    () => ({
      playlists,
      loading,
      error,
      loadPlaylists,
      createPlaylist,
      updatePlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
    }),
    [playlists, loading, error],
  )

  return <PlaylistsContext.Provider value={value}>{children}</PlaylistsContext.Provider>
}

export const usePlaylists = () => useContext(PlaylistsContext)

