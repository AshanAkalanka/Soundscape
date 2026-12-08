import { useState } from 'react'
import { Link } from 'react-router-dom'
import { freeImages, pickImage } from '../assets/freeImages'
import { useFavorites } from '../context/FavoritesContext'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { Heart, Play, Plus, ListMusic } from 'lucide-react'
import { PlaylistSelectorModal } from './PlaylistSelectorModal'

const Artwork = ({ src, title, rounded = 'rounded-2xl' }) => (
  <div className={`aspect-square overflow-hidden ${rounded} bg-[#181818] shadow-lg relative group/art`}>
    <img 
      src={src || pickImage(freeImages.trackFallbacks, title)} 
      alt={title}
      loading="lazy"
      onLoad={(e) => {
        if (e.currentTarget.naturalWidth === 120 && e.currentTarget.naturalHeight === 90) {
          e.currentTarget.src = pickImage(freeImages.trackFallbacks, title)
        }
      }}
      onError={(e) => {
        const fallback = pickImage(freeImages.trackFallbacks, title)
        if (e.currentTarget.src !== fallback) {
          e.currentTarget.src = fallback
        }
      }}
      className="h-full w-full object-cover transition-all duration-300 group-hover/art:scale-105 group-hover/art:brightness-90" 
    />
    {/* Subtle bottom vignette gradient matching reference */}
    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
    
    {/* Centered play button */}
    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-all duration-200 backdrop-blur-[2px]">
      <div className="grid h-9 w-9 place-items-center rounded-full bg-[#1DB954] text-black shadow-xl transform scale-90 group-hover:scale-100 transition-transform">
        <Play fill="currentColor" size={16} className="ml-0.5" />
      </div>
    </div>
  </div>
)

export const SongCard = ({ track, queue = [], compact = false }) => {
  const { playTrack, enqueue } = useMusicPlayer()
  const { isFavorite, toggleFavorite } = useFavorites()
  const liked = isFavorite(track.id)
  const [showPlaylistModal, setShowPlaylistModal] = useState(false)

  if (compact) {
    return (
      <>
        <article className="group rounded-xl p-2 hover:bg-white/5 transition flex items-center gap-3 relative">
          <div onClick={() => playTrack(track, queue)} className="w-12 h-12 shrink-0 cursor-pointer">
            <Artwork src={track.coverArt} title={track.title} rounded="rounded-xl" />
          </div>
          <div className="min-w-0 flex-1">
            <Link to={`/song/${track.id}`} className="block truncate text-xs sm:text-sm font-bold text-white hover:underline">
              {track.title}
            </Link>
            <p className="truncate text-[11px] sm:text-xs text-neutral-400 mt-0.5">{track.artist}</p>
          </div>
          <div className="touch-actions flex shrink-0 items-center gap-1 opacity-0 group-hover:opacity-100 transition">
            <button
              type="button"
              title="Add to playlist"
              onClick={(e) => { e.preventDefault(); setShowPlaylistModal(true) }}
              className="text-neutral-400 hover:text-white p-1 rounded-full hover:bg-white/10"
            >
              <ListMusic size={15} />
            </button>
            <button
              type="button"
              title="Add to queue"
              onClick={(e) => { e.preventDefault(); enqueue(track) }}
              className="text-neutral-400 hover:text-white p-1 rounded-full hover:bg-white/10"
            >
              <Plus size={15} />
            </button>
            <button
              type="button"
              title={liked ? "Remove favorite" : "Add to favorites"}
              onClick={(e) => { e.preventDefault(); toggleFavorite(track) }}
              className="p-1 rounded-full hover:bg-white/10"
            >
              <Heart size={15} className={liked ? "text-[#1DB954] fill-current" : "text-neutral-400 hover:text-white"} />
            </button>
          </div>
        </article>
        {showPlaylistModal && <PlaylistSelectorModal track={track} onClose={() => setShowPlaylistModal(false)} />}
      </>
    )
  }

  return (
    <>
      <article className="group relative flex flex-col cursor-pointer transition-transform duration-200">
        <div onClick={() => playTrack(track, queue)} className="w-full relative">
          <Artwork src={track.coverArt} title={track.title} rounded="rounded-2xl" />
          
          {/* Quick Action Overlay Icons */}
          <div className="touch-actions absolute top-2 right-2 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            <button
              type="button"
              title="Add to playlist"
              onClick={(e) => { e.stopPropagation(); setShowPlaylistModal(true) }}
              className="grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black hover:scale-110 transition backdrop-blur-sm"
            >
              <ListMusic size={13} />
            </button>
            <button
              type="button"
              title="Add to queue"
              onClick={(e) => { e.stopPropagation(); enqueue(track) }}
              className="grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black hover:scale-110 transition backdrop-blur-sm"
            >
              <Plus size={14} />
            </button>
            <button
              type="button"
              title={liked ? "Remove favorite" : "Add to favorites"}
              onClick={(e) => { e.stopPropagation(); toggleFavorite(track) }}
              className="grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white hover:bg-black hover:scale-110 transition backdrop-blur-sm"
            >
              <Heart size={13} className={liked ? "text-[#1DB954] fill-current" : "text-neutral-300 hover:text-white"} />
            </button>
          </div>
        </div>

        {/* Clean text metadata below artwork */}
        <div className="pt-2 min-w-0">
          <Link 
            to={`/song/${track.id}`} 
            className="block truncate text-xs sm:text-sm font-bold text-white group-hover:underline leading-tight"
          >
            {track.title}
          </Link>
          <p className="mt-1 truncate text-[11px] sm:text-xs text-neutral-400 leading-tight">
            {track.artist || 'Unknown Artist'}
          </p>
        </div>
      </article>
      {showPlaylistModal && <PlaylistSelectorModal track={track} onClose={() => setShowPlaylistModal(false)} />}
    </>
  )
}

export const ArtistCard = ({ artist }) => (
  <Link to={`/artist/${artist.id}`} className="group block relative cursor-pointer">
    <div className="w-full">
      <Artwork src={artist.image} title={artist.name} rounded="rounded-full shadow-lg" />
    </div>
    <div className="pt-2 text-center min-w-0">
      <h3 className="truncate text-xs sm:text-sm font-bold text-white group-hover:underline">{artist.name}</h3>
      <p className="mt-0.5 text-[11px] sm:text-xs text-neutral-400">Artist</p>
    </div>
  </Link>
)

export const AlbumCard = ({ album }) => (
  <Link to={`/album/${album.id}`} className="group block relative cursor-pointer">
    <div className="w-full">
      <Artwork src={album.image} title={album.title} rounded="rounded-2xl" />
    </div>
    <div className="pt-2 min-w-0">
      <h3 className="truncate text-xs sm:text-sm font-bold text-white group-hover:underline leading-tight">{album.title}</h3>
      <p className="mt-1 truncate text-[11px] sm:text-xs text-neutral-400 leading-tight">
        {album.artist} • Album
      </p>
    </div>
  </Link>
)

export const PlaylistCard = ({ playlist }) => {
  // Use latest added song cover if available, or suitable react icon if empty
  const latestTrack = (playlist.tracks || []).length
    ? [...playlist.tracks].reverse().find((t) => t.coverArt) || playlist.tracks[playlist.tracks.length - 1]
    : null
  const coverImage = latestTrack?.coverArt

  return (
    <Link to={`/playlist/${playlist._id}`} className="group block relative cursor-pointer">
      <div className="aspect-square w-full overflow-hidden rounded-2xl shadow-lg bg-[#181818] relative flex items-center justify-center border border-white/5 group-hover:border-white/20 transition-all">
        {coverImage ? (
          <img
            src={coverImage}
            alt={playlist.name}
            className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1c1c1f] to-[#121214] text-neutral-400 group-hover:text-white transition-colors">
            <ListMusic size={38} className="text-[#1DB954]/80 group-hover:text-[#1DB954] transition-colors" />
          </div>
        )}
      </div>
      <div className="pt-2 min-w-0">
        <h3 className="truncate text-xs sm:text-sm font-bold text-white group-hover:underline leading-tight">{playlist.name}</h3>
        <p className="mt-1 line-clamp-1 text-[11px] sm:text-xs text-neutral-400 leading-tight">
          Playlist • {(playlist.tracks || []).length} {(playlist.tracks || []).length === 1 ? 'song' : 'songs'}
        </p>
      </div>
    </Link>
  )
}
