import { SongCard } from '../components/Cards'
import { EmptyState } from '../components/EmptyState'
import { useMusicPlayer } from '../context/MusicPlayerContext'

export const HistoryPage = () => {
  const { history } = useMusicPlayer()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-ink">Recently Played</h1>
        <p className="mt-2 text-sm text-muted">Local listening history from preview playback.</p>
      </div>
      {!history.length ? <EmptyState title="No listening history" description="Play a preview and it will appear here automatically." /> : null}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {history.map((track, index) => <SongCard key={`${track.id}-${index}`} track={track} queue={history.slice(index + 1)} compact />)}
      </div>
    </div>
  )
}
