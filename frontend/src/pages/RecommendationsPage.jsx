import { useState } from 'react'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { RecommendationCards } from '../components/RecommendationCards'
import { aiService } from '../services/aiService'
import { Sparkles, Music, Brain, Leaf, Zap, CloudRain, Flame } from 'lucide-react'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { formatDuration } from '../utils/formatters'
import { normalizeTrack } from '../utils/normalizers'

const moods = [
  { label: 'focused', icon: <Brain size={16} /> },
  { label: 'calm', icon: <Leaf size={16} /> },
  { label: 'energized', icon: <Zap size={16} /> },
  { label: 'melancholy', icon: <CloudRain size={16} /> },
  { label: 'creative', icon: <Sparkles size={16} /> },
  { label: 'confident', icon: <Flame size={16} /> }
]

export const RecommendationsPage = () => {
  const [prompt, setPrompt] = useState('music for studying software engineering at night')
  const [items, setItems] = useState([])
  const [playlist, setPlaylist] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { playTrack } = useMusicPlayer()

  const recommend = async (event) => {
    event?.preventDefault()
    setLoading(true)
    setError('')
    try {
      const results = await aiService.recommend(prompt)
      setItems(results.map((track) => ({ ...normalizeTrack(track), reason: track.reason })))
      setPlaylist(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const generatePlaylist = async (mood) => {
    setLoading(true)
    setError('')
    try {
      const result = await aiService.generatePlaylist(mood)
      setPlaylist({
        ...result,
        tracks: (result.tracks || []).map(normalizeTrack),
      })
      setItems([])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-3 border-b border-white/10 pb-6">
        <Sparkles size={32} className="text-accent" />
        <div>
          <h1 className="break-words text-2xl sm:text-4xl font-bold text-white tracking-tight">AI Recommendations</h1>
          <p className="mt-2 text-sm text-muted">Use Gemini-powered prompts for mood-based recommendations and playlist ideas from YouTube.</p>
        </div>
      </div>
      
      <form onSubmit={recommend} className="bg-[#181818] rounded-xl p-5 border border-white/5 shadow-xl">
        <textarea 
          value={prompt} 
          onChange={(event) => setPrompt(event.target.value)} 
          rows="3" 
          placeholder="Describe the vibe you're looking for..."
          className="w-full resize-none rounded-md bg-[#2a2a2a] p-4 text-sm text-white outline-none focus:ring-2 focus:ring-white/20 transition placeholder-muted/60" 
        />
        <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {moods.map((mood) => (
              <button 
                key={mood.label} 
                type="button" 
                onClick={() => generatePlaylist(mood.label)} 
                className="rounded-full bg-[#2a2a2a] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#3e3e3e] flex items-center gap-2"
              >
                <span>{mood.icon}</span>
                <span className="capitalize">{mood.label}</span>
              </button>
            ))}
          </div>
          <button type="submit" className="rounded-full bg-white px-8 py-2 text-sm font-bold text-black transition hover:scale-105 shrink-0">
            Recommend
          </button>
        </div>
      </form>
      
      {loading ? <LoadingSpinner label="Asking AI" /> : null}
      {error ? <ErrorState message={error} /> : null}
      
      {playlist ? (
        <section className="mt-8">
          <h2 className="min-w-0 break-words text-xl sm:text-2xl font-bold text-white mb-6 flex items-center gap-2">
             <Music className="text-muted" size={24} />
             {playlist.playlistName}
          </h2>
          <div className="bg-[#181818] rounded-xl border border-white/5 overflow-hidden">
             <div className="grid grid-cols-[16px_minmax(0,1fr)] sm:grid-cols-[16px_minmax(0,1fr)_120px] gap-3 sm:gap-4 p-4 border-b border-white/5 text-sm text-muted font-medium items-center sm:px-6">
                <div>#</div>
                <div>Title</div>
                <div className="hidden sm:block text-right">Duration</div>
             </div>
            <div className="p-2">
              {(playlist.tracks || []).map((track, index) => (
                <div 
                  key={track.id || `${track.title}-${index}`} 
                  onClick={() => playTrack(track, playlist.tracks.slice(index + 1))}
                  className="grid grid-cols-[16px_minmax(0,1fr)] sm:grid-cols-[16px_minmax(0,1fr)_120px] gap-3 sm:gap-4 p-3 rounded-md text-sm text-muted hover:bg-[#2a2a2a] items-center sm:px-4 cursor-pointer group transition"
                >
                  <div className="text-muted group-hover:hidden">{index + 1}</div>
                  <div className="hidden group-hover:block text-white">
                     <Sparkles size={14} />
                  </div>
                  <div className="flex items-center gap-3 min-w-0">
                     <img src={track.coverArt} className="w-10 h-10 rounded object-cover" alt="" />
                     <div className="min-w-0">
                       <span className="block font-medium text-white group-hover:text-accent truncate">{track.title}</span>
                       <span className="block truncate">{track.artist}</span>
                     </div>
                  </div>
                  <div className="hidden sm:block text-right">
                     {formatDuration(track.durationMs)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      
      {items.length ? (
        <div className="mt-8">
           <h2 className="text-2xl font-bold text-white mb-6">AI Suggestions</h2>
           <RecommendationCards items={items} />
        </div>
      ) : !playlist && !loading && (
        <div className="mt-8">
           <EmptyState title="No AI picks yet" description="Submit a prompt or choose a mood to generate recommendations." />
        </div>
      )}
    </div>
  )
}
