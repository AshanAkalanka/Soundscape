import { useState } from 'react'
import { usePlaylists } from '../context/PlaylistsContext'
import { Plus, X, ListMusic, Check } from 'lucide-react'

export const PlaylistSelectorModal = ({ track, onClose }) => {
  const { playlists, addSongToPlaylist, createPlaylist } = usePlaylists()
  const [isCreating, setIsCreating] = useState(false)
  const [newPlaylistName, setNewPlaylistName] = useState('')
  const [loadingId, setLoadingId] = useState(null)
  const [successId, setSuccessId] = useState(null)

  const handleAdd = async (playlistId) => {
    setLoadingId(playlistId)
    try {
      await addSongToPlaylist(playlistId, track)
      setSuccessId(playlistId)
      setTimeout(() => {
        onClose()
      }, 1000)
    } catch (err) {
      console.error(err)
      setLoadingId(null)
    }
  }

  const handleCreateAndAdd = async (e) => {
    e.preventDefault()
    if (!newPlaylistName.trim()) return
    setLoadingId('new')
    try {
      const playlist = await createPlaylist({ name: newPlaylistName })
      await addSongToPlaylist(playlist._id, track)
      setSuccessId('new')
      setTimeout(() => {
        onClose()
      }, 1000)
    } catch (err) {
      console.error(err)
      setLoadingId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm max-h-[calc(100dvh-2rem)] flex flex-col rounded-2xl bg-[#181818] border border-white/10 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-white/5">
          <h2 className="text-lg font-bold text-white">Add to Playlist</h2>
          <button onClick={onClose} className="text-muted hover:text-white transition">
            <X size={20} />
          </button>
        </div>
        
        <div className="min-h-0 max-h-[300px] overflow-y-auto p-2 scroll-hide">
          {playlists.map(playlist => {
            const latestTrack = [...(playlist.tracks || [])].reverse().find(t => t.coverArt)
            const cover = latestTrack?.coverArt
            return (
              <button
                key={playlist._id}
                onClick={() => handleAdd(playlist._id)}
                disabled={loadingId !== null}
                className="w-full flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 transition text-left group"
              >
                <div className="h-10 w-10 shrink-0 rounded-lg overflow-hidden bg-[#282828] flex items-center justify-center text-muted group-hover:text-white transition">
                  {successId === playlist._id ? (
                    <Check size={20} className="text-green-400" />
                  ) : cover ? (
                    <img src={cover} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <ListMusic size={18} className="text-[#1DB954]" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold text-white/90 group-hover:text-white">{playlist.name}</p>
                  <p className="truncate text-[11px] text-muted">{(playlist.tracks || []).length} songs</p>
                </div>
              </button>
            )
          })}
          {!playlists.length && !isCreating && (
            <p className="text-sm text-muted text-center py-6">You don't have any playlists yet.</p>
          )}
        </div>

        <div className="p-4 border-t border-white/5 bg-[#121212]">
          {!isCreating ? (
            <button
              onClick={() => setIsCreating(true)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-white/5 hover:bg-white/10 transition text-sm font-bold text-white"
            >
              <Plus size={18} /> New Playlist
            </button>
          ) : (
            <form onSubmit={handleCreateAndAdd} className="flex min-w-0 gap-2">
              <input
                autoFocus
                value={newPlaylistName}
                onChange={e => setNewPlaylistName(e.target.value)}
                placeholder="Playlist name..."
                className="min-w-0 flex-1 rounded-full bg-[#282828] px-4 py-2 text-sm text-white outline-none focus:ring-2 focus:ring-white/20"
              />
              <button
                type="submit"
                disabled={!newPlaylistName.trim() || loadingId !== null}
                className="shrink-0 px-4 py-2 rounded-full bg-white text-black text-sm font-bold disabled:opacity-50 transition"
              >
                {successId === 'new' ? 'Added!' : 'Create'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
