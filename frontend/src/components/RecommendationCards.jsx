import { SongCard } from './Cards'
import { normalizeTrack } from '../utils/normalizers'

export const RecommendationCards = ({ items = [] }) => {
  const tracks = items.map(normalizeTrack)

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-5 pt-1">
      {tracks.map((track, index) => (
        <div
          key={track.id || `${track.title}-${index}`}
          className="min-w-0 animate-fade-in"
          style={{ animationDelay: `${index * 40}ms` }}
        >
          <SongCard track={track} queue={tracks.slice(index + 1)} compact={false} />
        </div>
      ))}
    </div>
  )
}

