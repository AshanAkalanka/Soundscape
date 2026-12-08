import { useState } from 'react'
import { PlaylistCard } from '../components/Cards'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { usePlaylists } from '../context/PlaylistsContext'
import { Plus } from 'lucide-react'

export const PlaylistsPage = () => {
  const { playlists, loading, error, createPlaylist } = usePlaylists()
  const [name, setName] = useState('')

  const submit = async (event) => {
    event.preventDefault()
    if (!name.trim()) return
    await createPlaylist({ name, description: 'Built in SoundScape', isPublic: false })
    setName('')
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end border-b border-white/10 pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">Your Playlists</h1>
          <p className="mt-1 text-xs text-muted">Create study sets, mood boards, and curated listening paths.</p>
        </div>
        <form onSubmit={submit} className="flex min-w-0 gap-2 w-full md:w-auto">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="New playlist name"
            className="h-9 min-w-0 flex-1 rounded-full border border-white/15 bg-white/5 px-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition placeholder-muted/70 md:min-w-[200px]"
          />
          <button 
            type="submit" 
            disabled={!name.trim()} 
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] px-4 py-1.5 text-xs font-bold text-black transition hover:scale-105 disabled:opacity-50"
          >
            <Plus size={15} />
            Create
          </button>
        </form>
      </div>
      
      {loading ? <LoadingSpinner label="Loading playlists" /> : null}
      {error ? <ErrorState message={error} /> : null}
      {!loading && !playlists.length ? <EmptyState title="Create your first playlist" description="It's easy, we'll help you." /> : null}
      
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
        {playlists.map((playlist) => <PlaylistCard key={playlist._id} playlist={playlist} />)}
      </div>
    </div>
  )
}
