import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useFavorites } from '../context/FavoritesContext'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { musicService } from '../services/musicService'
import { formatDuration } from '../utils/formatters'
import { normalizeTrack } from '../utils/normalizers'
import { PlaylistSelectorModal } from '../components/PlaylistSelectorModal'
import { Play, Heart, Plus, ListMusic } from 'lucide-react'

export const SongDetails = () => {
  const { id } = useParams()
  const { playTrack, enqueue } = useMusicPlayer()
  const { isFavorite, toggleFavorite } = useFavorites()
  const [track, setTrack] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showPlaylistModal, setShowPlaylistModal] = useState(false)

  useEffect(() => {
    const load = async () => {
      try {
        setTrack(normalizeTrack(await musicService.track(id)))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <LoadingSpinner label="Loading song details" />
  if (error) return <ErrorState message={error} />

  const liked = isFavorite(track.id)

  return (
    <section className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start md:items-center">
      {/* Artwork */}
      <div className="aspect-square w-full max-w-[240px] sm:max-w-[280px] lg:max-w-[300px] shrink-0 overflow-hidden rounded-2xl bg-[#181818] shadow-2xl border border-white/5">
        {track.coverArt ? (
          <img src={track.coverArt} alt={track.title} className="h-full w-full object-cover" />
        ) : null}
      </div>

      {/* Song Info */}
      <div className="flex-1 min-w-0">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#1ed760]">
          Song
        </span>

        {/* Scaled & readable title */}
        <h1 className="mt-1.5 text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-snug">
          {track.title}
        </h1>

        <p className="mt-2 text-sm sm:text-base font-medium text-neutral-300">
          {track.artist}
        </p>

        <p className="mt-1 text-xs text-neutral-400">
          {track.album || 'Single'} {track.durationMs ? `· ${formatDuration(track.durationMs)}` : ''}
        </p>

        {/* Small & sleek action buttons */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button 
            type="button" 
            onClick={() => playTrack(track)} 
            className="inline-flex items-center gap-2 rounded-full bg-[#1DB954] hover:bg-[#1ed760] px-4 py-2 text-xs sm:text-sm font-bold text-black transition hover:scale-105 active:scale-95 shadow-md cursor-pointer"
          >
            <Play size={14} fill="currentColor" className="ml-0.5" />
            <span>Play</span>
          </button>

          <button 
            type="button" 
            onClick={() => toggleFavorite(track)} 
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition hover:scale-105 active:scale-95 border border-white/10 cursor-pointer"
          >
            <Heart size={14} className={liked ? "fill-[#1DB954] text-[#1DB954]" : "text-white/80"} />
            <span>{liked ? 'Remove favorite' : 'Add favorite'}</span>
          </button>

          <button 
            type="button" 
            onClick={() => setShowPlaylistModal(true)} 
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition hover:scale-105 active:scale-95 border border-white/10 cursor-pointer"
          >
            <ListMusic size={14} className="text-white/80" />
            <span>Add to playlist</span>
          </button>

          <button 
            type="button" 
            onClick={() => enqueue(track)} 
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 hover:bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-white transition hover:scale-105 active:scale-95 cursor-pointer"
          >
            <Plus size={14} className="text-white/80" />
            <span>Add to queue</span>
          </button>
        </div>

        {/* Sub-links */}
        <div className="mt-5 flex gap-4 text-xs sm:text-sm text-neutral-400">
          {track.artistId ? (
            <Link className="hover:text-white hover:underline transition" to={`/artist/${track.artistId}`}>
              Artist details
            </Link>
          ) : null}
          {track.albumId ? (
            <Link className="hover:text-white hover:underline transition" to={`/album/${track.albumId}`}>
              Album details
            </Link>
          ) : null}
        </div>
      </div>

      {showPlaylistModal && <PlaylistSelectorModal track={track} onClose={() => setShowPlaylistModal(false)} />}
    </section>
  )
}
