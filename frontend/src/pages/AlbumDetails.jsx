import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { SongCard } from '../components/Cards'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { musicService } from '../services/musicService'
import { normalizeAlbum } from '../utils/normalizers'

export const AlbumDetails = () => {
  const { id } = useParams()
  const [album, setAlbum] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        setAlbum(normalizeAlbum(await musicService.album(id)))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  if (loading) return <LoadingSpinner label="Loading album" />
  if (error) return <ErrorState message={error} />

  return (
    <section className="space-y-8">
      <div className="flex flex-col md:flex-row gap-6 lg:gap-8 items-start md:items-end">
        <div className="aspect-square w-full max-w-[240px] sm:max-w-[280px] lg:max-w-[300px] shrink-0 overflow-hidden rounded-2xl bg-[#181818] shadow-2xl border border-white/5">
          {album.image ? <img src={album.image} alt={album.title} className="h-full w-full object-cover" /> : null}
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#1ed760]">Album</span>
          <h1 className="mt-1.5 text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight leading-snug">{album.title}</h1>
          <p className="mt-2 text-sm text-neutral-400">{album.artist} · {album.totalTracks} tracks · {album.releaseDate}</p>
        </div>
      </div>
      {album.tracks.length ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {album.tracks.map((track, index) => <SongCard key={track.id || index} track={{ ...track, coverArt: track.coverArt || album.image, album: album.title }} queue={album.tracks.slice(index + 1)} compact />)}
        </div>
      ) : (
        <EmptyState title="No track list available" description="The backend returned album metadata without track items." />
      )}
    </section>
  )
}

