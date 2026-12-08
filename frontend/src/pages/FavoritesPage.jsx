import { SongCard } from '../components/Cards'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useFavorites } from '../context/FavoritesContext'
import { Heart } from 'lucide-react'

export const FavoritesPage = () => {
  const { favorites, loading, error, loadFavorites } = useFavorites()

  return (
    <div className="space-y-6 font-sans">
      <section className="flex flex-col sm:flex-row gap-5 items-center sm:items-end pb-6 border-b border-white/10">
        <div className="h-32 w-32 sm:h-36 sm:w-36 shrink-0 flex items-center justify-center shadow-xl rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-400">
          <Heart size={44} fill="white" className="text-white" />
        </div>
        <div className="flex-1 pb-1 text-center sm:text-left flex flex-col items-center sm:items-start">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1ed760]">Playlist</span>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-white tracking-tight">Liked Songs</h1>
          <p className="mt-1.5 text-xs font-medium text-white/70">
            {favorites.length} songs saved to library
          </p>
        </div>
      </section>

      {loading ? <LoadingSpinner label="Loading favorites" /> : null}
      {error ? <ErrorState message={error} onRetry={loadFavorites} /> : null}
      {!loading && !favorites.length ? (
        <EmptyState title="Songs you like will appear here" description="Save songs by tapping the heart icon." />
      ) : null}
      
      <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {favorites.map((track, index) => (
          <SongCard key={track.favoriteId || track.id} track={track} queue={favorites.slice(index + 1)} compact />
        ))}
      </div>
    </div>
  )
}
