import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { favoriteService } from '../services/favoriteService'
import { trackPayload, normalizeTrack } from '../utils/normalizers'
import { useAuth } from './AuthContext'

const FavoritesContext = createContext(null)

export const FavoritesProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const loadFavorites = async () => {
    if (!isAuthenticated) return
    setLoading(true)
    setError('')
    try {
      const items = await favoriteService.all()
      setFavorites(items.map(normalizeTrack))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFavorites()
  }, [isAuthenticated])

  const isFavorite = (trackId) => favorites.some((track) => track.id === trackId)

  const toggleFavorite = async (track) => {
    const existing = favorites.find((item) => item.id === track.id)
    if (existing) {
      await favoriteService.remove(existing.favoriteId)
      setFavorites((items) => items.filter((item) => item.id !== track.id))
      return
    }

    const saved = await favoriteService.add(trackPayload(track))
    setFavorites((items) => [normalizeTrack(saved), ...items])
  }

  const value = useMemo(
    () => ({ favorites, loading, error, loadFavorites, isFavorite, toggleFavorite }),
    [favorites, loading, error],
  )

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export const useFavorites = () => useContext(FavoritesContext)

