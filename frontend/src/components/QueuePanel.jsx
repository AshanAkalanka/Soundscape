import { useMusicPlayer } from '../context/MusicPlayerContext'
import { EmptyState } from './EmptyState'
import { ListMusic, Trash2, Play } from 'lucide-react'

export const QueuePanel = () => {
  const { queue, clearQueue, playTrack } = useMusicPlayer()

  if (!queue.length) {
    return <EmptyState title="Queue is clear" description="Add tracks from any card to build your next listening session." />
  }

  return (
    <section className="bg-[#181818] rounded-xl p-5 shadow-2xl border border-white/10">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ListMusic size={20} className="text-white" />
          <h2 className="text-base font-bold text-white">Up Next</h2>
        </div>
        <button type="button" onClick={clearQueue} className="text-muted transition hover:text-white group">
          <Trash2 size={18} className="group-hover:scale-110 transition" />
        </button>
      </div>
      <div className="space-y-1 max-h-96 overflow-y-auto scroll-hide">
        {queue.map((track, index) => (
          <button
            type="button"
            key={`${track.id}-${index}`}
            onClick={() => playTrack(track, queue.slice(index + 1))}
            className="group flex w-full items-center gap-3 rounded-md p-2 text-left transition hover:bg-[#2a2a2a]"
          >
            <div className="relative h-10 w-10 shrink-0 rounded overflow-hidden">
              <img src={track.coverArt} alt="" className="h-full w-full object-cover group-hover:brightness-50 transition" />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                <Play fill="white" size={16} className="text-white ml-0.5" />
              </div>
            </div>
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium text-white group-hover:text-accent transition">{track.title}</span>
              <span className="block truncate text-xs text-muted">{track.artist}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  )
}
