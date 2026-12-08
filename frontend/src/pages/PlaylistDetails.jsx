import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { usePlaylists } from '../context/PlaylistsContext'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { playlistService } from '../services/playlistService'
import { normalizeTrack } from '../utils/normalizers'
import { ListMusic } from 'lucide-react'

export const PlaylistDetails = () => {
  const { id } = useParams()
  const { updatePlaylist, removeSongFromPlaylist } = usePlaylists()
  const { playTrack, currentTrack } = useMusicPlayer()
  
  const [playlist, setPlaylist] = useState(null)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const data = await playlistService.one(id)
        setPlaylist(data)
        setName(data.name)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const saveName = async (event) => {
    event.preventDefault()
    setPlaylist(await updatePlaylist(id, { name }))
  }

  const removeTrack = async (songId) => {
    setPlaylist(await removeSongFromPlaylist(id, songId))
  }

  if (loading) return <LoadingSpinner label="Loading playlist" />
  if (error) return <ErrorState message={error} />

  const tracks = (playlist.tracks || []).map(normalizeTrack)
  const latestTrack = tracks.length
    ? [...tracks].reverse().find((t) => t.coverArt) || tracks[tracks.length - 1]
    : null
  const coverImage = latestTrack?.coverArt

  return (
    <div className="space-y-8">
      <section className="flex flex-col sm:flex-row gap-6 items-center sm:items-end rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 shadow-xl">
        <div className="h-36 w-36 sm:h-44 sm:w-44 shrink-0 overflow-hidden rounded-2xl shadow-2xl bg-[#181818] flex items-center justify-center border border-white/10">
          {coverImage ? (
            <img src={coverImage} alt={playlist.name} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-800 to-neutral-900 text-neutral-400">
              <ListMusic size={48} className="text-[#1DB954]" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0 pb-1 text-center sm:text-left w-full">
          <p className="text-xs uppercase tracking-[0.2em] font-bold text-[#1ed760]">Playlist</p>
          <form onSubmit={saveName} className="mt-2 flex flex-col gap-3 sm:flex-row items-center sm:items-start">
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-3xl sm:text-4xl font-bold text-white outline-none border-b border-transparent focus:border-white/20 pb-1 w-full"
            />
            <button className="rounded-full bg-white px-5 py-2 text-xs font-bold text-black hover:scale-105 transition shadow shrink-0" type="submit">
              Save name
            </button>
          </form>
          <p className="mt-2 text-xs sm:text-sm text-neutral-400">{tracks.length} tracks · {playlist.description || 'Personal playlist'}</p>
        </div>
      </section>
      {!tracks.length ? <EmptyState title="This playlist is empty" description="Add tracks from search results or recommendations." /> : null}
      <div className="flex flex-col border-t border-white/5 mt-8">
        {tracks.map((track, index) => {
          const isPlaying = currentTrack?.id === track.id;
          return (
            <div 
              key={track.favoriteId || track.id} 
              className="group flex min-w-0 items-center justify-between gap-2 border-b border-white/5 py-4 px-2 hover:bg-white/[0.02] transition-colors cursor-pointer"
              onDoubleClick={() => playTrack(track, tracks.slice(index + 1))}
            >
              <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-6">
                <div className="w-6 text-right relative flex justify-end items-center shrink-0">
                  {isPlaying && <div className="absolute -left-4 h-1.5 w-1.5 rounded-full bg-white" />}
                  <span className={`touch-index hidden sm:block text-sm group-hover:hidden font-medium ${isPlaying ? 'text-white' : 'text-white/40'}`}>{index + 1}</span>
                  <button onClick={() => playTrack(track, tracks.slice(index + 1))} className="touch-play block sm:hidden sm:group-hover:block text-white" aria-label={`Play ${track.title}`}>
                     <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                  </button>
                </div>
                <div className="flex flex-col min-w-0 pr-4">
                  <span className={`text-[15px] font-medium truncate group-hover:text-white transition-colors ${isPlaying ? 'text-white' : 'text-white/90'}`}>
                    {track.title}
                  </span>
                  <span className="text-[11px] text-white/40 mt-0.5 truncate">{track.artist}</span>
                </div>
              </div>
              
              <div className="flex shrink-0 items-center gap-2 sm:gap-6 text-white/40">
                <span className="hidden min-[380px]:inline text-[13px] font-medium font-mono tracking-tighter">
                  {track.durationMs ? `${Math.floor(track.durationMs / 60000)}:${((track.durationMs % 60000) / 1000).toFixed(0).padStart(2, '0')}` : '2:38'}
                </span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeTrack(track.favoriteId) }}
                  className="touch-actions opacity-0 group-hover:opacity-100 transition-opacity hover:text-white flex items-center justify-center w-8 h-8 rounded-full hover:bg-white/10"
                  aria-label={`Remove ${track.title} from playlist`}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 12a2 2 0 11-4 0 2 2 0 014 0zm8 0a2 2 0 11-4 0 2 2 0 014 0zm8 0a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

