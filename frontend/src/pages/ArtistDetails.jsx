import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { compactNumber, formatDuration } from '../utils/formatters'
import { normalizeArtist, normalizeSearchResults } from '../utils/normalizers'
import { musicService } from '../services/musicService'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { ArrowLeft, Play, Shuffle, UserPlus, Check, MoreHorizontal } from 'lucide-react'

export const ArtistDetails = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { playTrack, currentTrack, isPlaying } = useMusicPlayer()

  const [artist, setArtist] = useState(null)
  const [topSongs, setTopSongs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isFollowing, setIsFollowing] = useState(false)

  useEffect(() => {
    let active = true
    const load = async () => {
      try {
        setLoading(true)
        setError('')
        const rawArtist = await musicService.artist(id)
        const normalized = normalizeArtist(rawArtist)
        if (!active) return
        setArtist(normalized)

        // Fetch top songs by searching the artist name
        try {
          const searchData = await musicService.search(normalized.name)
          if (!active) return
          const normSearch = normalizeSearchResults(searchData)
          setTopSongs(normSearch.tracks.slice(0, 10))
        } catch {
          // Fallback if search fails
          if (active) setTopSongs([])
        }
      } catch (err) {
        if (active) setError(err.message)
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [id])

  const handlePlayAll = () => {
    if (topSongs.length > 0) {
      playTrack(topSongs[0], topSongs.slice(1))
    }
  }

  const handleShuffle = () => {
    if (topSongs.length > 0) {
      const shuffled = [...topSongs].sort(() => Math.random() - 0.5)
      playTrack(shuffled[0], shuffled.slice(1))
    }
  }

  if (loading) return <LoadingSpinner label="Loading artist..." />
  if (error) return <ErrorState message={error} />
  if (!artist) return null

  const followersCount = artist.followers || 1240000
  const monthlyAudience = Math.max(Math.floor(followersCount * 1.6), 500000)

  return (
    <div className="space-y-6 pb-24 font-sans animate-fade-in">
      {/* ── 1. Hero Banner matching Reference UI (Olivia Rodrigo style) ── */}
      <div className="relative w-full h-[360px] sm:h-[420px] rounded-3xl overflow-hidden shadow-2xl bg-neutral-900 border border-white/5">
        {artist.image ? (
          <img
            src={artist.image}
            alt={artist.name}
            className="absolute inset-0 w-full h-full object-cover object-top filter brightness-95"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 to-black" />
        )}

        {/* Ambient Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/20 to-transparent" />

        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="absolute top-5 left-5 z-20 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white hover:bg-black/90 backdrop-blur-md transition shadow-lg hover:scale-105 cursor-pointer"
          title="Go back"
        >
          <ArrowLeft size={18} />
        </button>

        {/* Artist Information & Action Buttons (bottom-left) */}
        <div className="absolute bottom-6 left-6 right-6 z-10 flex flex-col items-start">
          <h1 className="max-w-full max-sm:break-words text-3xl sm:text-5xl md:text-6xl font-bold text-white tracking-tight drop-shadow-md">
            {artist.name}
          </h1>

          {/* Subscribers & Monthly Audience Stats */}
          <div className="mt-2.5 flex flex-wrap items-center gap-4 sm:gap-6 text-[10px] sm:text-xs font-bold uppercase tracking-widest text-neutral-300">
            <span>{compactNumber(followersCount)} SUBSCRIBERS</span>
            <span>{compactNumber(monthlyAudience)} MONTHLY AUDIENCE</span>
          </div>

          {/* Follow + More Options */}
          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsFollowing(!isFollowing)}
              className={`inline-flex items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition shadow hover:scale-105 cursor-pointer ${
                isFollowing
                  ? 'bg-white/20 text-white border border-white/30 backdrop-blur-md'
                  : 'bg-white text-black hover:bg-neutral-200'
              }`}
            >
              {isFollowing ? <Check size={14} className="text-[#1DB954]" /> : <UserPlus size={14} />}
              {isFollowing ? 'Following' : 'Follow'}
            </button>

            <button
              type="button"
              className="grid h-8 w-8 place-items-center rounded-full bg-white/10 hover:bg-white/20 text-white transition backdrop-blur-md cursor-pointer"
              title="More options"
            >
              <MoreHorizontal size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* ── 2. Play & Shuffle Action Row ── */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={handlePlayAll}
          disabled={!topSongs.length}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#1db954] hover:bg-[#1ed760] px-4 py-1.5 text-xs font-bold text-black transition shadow-md hover:scale-105 disabled:opacity-40 cursor-pointer"
        >
          <Play fill="currentColor" size={13} className="ml-0.5" />
          Play
        </button>

        <button
          type="button"
          onClick={handleShuffle}
          disabled={!topSongs.length}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition border border-white/5 hover:scale-105 disabled:opacity-40 cursor-pointer"
        >
          <Shuffle size={13} />
          Shuffle
        </button>
      </div>

      {/* ── 3. Top Songs Section ── */}
      <section className="space-y-3 pt-2">
        <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">Top Songs</h2>

        <div className="space-y-2">
          {topSongs.map((track, index) => {
            const isCurrent = currentTrack?.id === track.id
            return (
              <div
                key={track.id || index}
                onClick={() => playTrack(track, topSongs.slice(index + 1))}
                className={`group flex items-center justify-between rounded-2xl p-3 border transition cursor-pointer ${
                  isCurrent
                    ? 'bg-[#1e1e1e] border-[#1DB954]/40 text-white shadow-md'
                    : 'bg-[#141414] hover:bg-[#1a1a1a] border-white/5 hover:border-white/10 text-white'
                }`}
              >
                {/* Left: Index + Artwork + Title/Artist */}
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
                  <span className="w-5 text-center text-xs font-semibold text-neutral-400 group-hover:text-white shrink-0">
                    {isCurrent && isPlaying ? (
                      <span className="text-[#1DB954] font-bold">▶</span>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <img
                    src={track.coverArt}
                    alt={track.title}
                    className="h-10 w-10 rounded-lg object-cover shadow shrink-0 bg-neutral-800"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs sm:text-sm font-bold text-white group-hover:underline leading-tight">
                      {track.title}
                    </p>
                    <p className="truncate text-[11px] text-neutral-400 mt-0.5">
                      {track.artist}
                    </p>
                  </div>
                </div>

                {/* Right: Plays & Duration */}
                <div className="flex items-center gap-6 shrink-0 text-xs text-neutral-400 font-medium pr-2">
                  <span className="hidden sm:inline opacity-70">
                    {compactNumber(track.popularity ? track.popularity * 15000 : 350000)}
                  </span>
                  <span>{formatDuration(track.durationMs || 180000)}</span>
                </div>
              </div>
            )
          })}

          {!topSongs.length && (
            <div className="rounded-2xl border border-white/5 bg-[#141414] p-6 text-center text-xs text-neutral-400 italic">
              No top songs currently loaded.
            </div>
          )}
        </div>
      </section>

      {/* ── 4. Genres Section ── */}
      {artist.genres?.length > 0 && (
        <section className="space-y-3 pt-4">
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Genres</h2>
          <div className="flex flex-wrap gap-2">
            {artist.genres.map((genre) => (
              <span
                key={genre}
                className="rounded-full bg-white/5 border border-white/10 px-3.5 py-1.5 text-xs font-semibold text-neutral-300"
              >
                {genre}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
