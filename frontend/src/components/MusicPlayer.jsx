import { useState, useEffect, useRef } from 'react'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { formatDuration } from '../utils/formatters'
import { fetchSyncedLyrics } from '../utils/lyricsHelper'
import { QueuePanel } from './QueuePanel'
import { 
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX, 
  ListMusic, ChevronDown, Maximize2, MoreHorizontal, Mic2, BookOpen 
} from 'lucide-react'
const PLAYER_TABS = [
  { id: 'lyrics', label: 'Lyrics', icon: Mic2 },
  { id: 'queue', label: 'Queue', icon: ListMusic },
  { id: 'story', label: 'Story', icon: BookOpen },
]

export const MusicPlayer = ({ sidebarState = 'icons' }) => {
  const [showQueue, setShowQueue] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [activeTab, setActiveTab] = useState('lyrics') // 'lyrics' | 'queue' | 'story'
  
  const {
    currentTrack,
    isPlaying,
    progress,
    duration,
    volume,
    togglePlay,
    previous,
    next,
    seek,
    setVolume,
  } = useMusicPlayer()

  const [lyrics, setLyrics] = useState([])
  const [loadingLyrics, setLoadingLyrics] = useState(false)
  const activeLyricRef = useRef(null)
  const lyricsContainerRef = useRef(null)

  // Fetch authentic millisecond-synced lyrics on track change
  useEffect(() => {
    if (!currentTrack) {
      setLyrics([])
      setLoadingLyrics(false)
      return
    }

    let isCurrent = true
    setLoadingLyrics(true)

    fetchSyncedLyrics(currentTrack, duration || 180).then((lines) => {
      if (isCurrent) {
        setLyrics(lines || [])
        setLoadingLyrics(false)
      }
    })

    return () => {
      isCurrent = false
    }
  }, [currentTrack?.id, currentTrack?.youtubeVideoId, currentTrack?.title, currentTrack?.artist])

  // Find active lyric index based on progress (starts at -1 when before first line)
  const activeLyricIndex = lyrics.reduce((acc, line, idx) => {
    return progress >= line.time ? idx : acc
  }, -1)

  // Auto-scroll to center active lyric
  useEffect(() => {
    if (isFullscreen && activeTab === 'lyrics' && activeLyricIndex >= 0 && activeLyricRef.current && lyricsContainerRef.current) {
      activeLyricRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
    }
  }, [activeLyricIndex, isFullscreen, activeTab])

  // Negative remaining time format (e.g. -4:43)
  const remainingTime = Math.max(0, (duration || 30) - progress)

  return (
    <>
      {showQueue && !isFullscreen ? (
        <div className="fixed z-[110] w-[min(24rem,calc(100vw-2rem))] bottom-24 right-4">
          <QueuePanel />
        </div>
      ) : null}
      
      {/* Fullscreen player */}
      {isFullscreen && currentTrack && (
        <div className="player-ambient-shell fixed inset-0 z-[100] flex flex-col text-white overflow-hidden animate-fade-in select-none">
          <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
            {currentTrack.coverArt && (
              <div 
                className={`player-ambient-cover ${isPlaying ? '' : 'player-ambient-paused'}`}
                style={{ backgroundImage: `url(${currentTrack.coverArt})` }}
              />
            )}
            <div className={`player-ambient-bloom ${isPlaying ? '' : 'player-ambient-paused'}`} />
            <div className="player-ambient-glass absolute inset-0" />
            <div className="player-ambient-vignette absolute inset-0" />
          </div>

          {/* Top Bar: Close Chevron Button */}
          <header className="relative z-10 px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between shrink-0">
            <button 
              type="button"
              onClick={() => setIsFullscreen(false)} 
              className="player-glass-control grid h-10 w-10 place-items-center rounded-full text-white/90 hover:text-white transition cursor-pointer"
              title="Collapse"
            >
              <ChevronDown size={22} />
            </button>
          </header>

          {/* Main 2-Column Content: Left Controls, Right Synchronized Lyrics */}
          <main className="relative z-10 flex-1 min-h-0 flex flex-col lg:flex-row items-center max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-12 pb-[calc(1rem+env(safe-area-inset-bottom))] lg:pb-8 overflow-y-auto overflow-x-hidden lg:overflow-hidden gap-6 lg:gap-16 scroll-hide">
            
            {/* Left Column: Artwork, Tabs, Song Info & Controls */}
            <div className="w-full lg:w-[400px] shrink-0 flex flex-col items-center justify-center">
              
              {/* Artwork */}
              <div className="w-full max-w-[min(280px,42svh)] sm:max-w-[320px] aspect-square rounded-3xl overflow-hidden shadow-[0_24px_60px_-15px_rgba(0,0,0,0.8)] border border-white/10 relative group">
                <img
                  src={currentTrack.coverArt}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>

              {/* Lyrics, queue, and story tabs */}
              <div className="mt-3.5 inline-flex items-center rounded-full p-1 bg-black/40 backdrop-blur-xl border border-white/10 shadow-[0_4px_20px_rgba(0,0,0,0.35)] gap-1">
                {PLAYER_TABS.map((tab) => {
                  const Icon = tab.icon
                  const isActive = activeTab === tab.id
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      aria-pressed={isActive}
                      className={`flex h-8 items-center gap-1.5 px-3.5 sm:px-4 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer select-none ${
                        isActive
                          ? 'bg-[#1DB954] text-black shadow-[0_2px_10px_rgba(29,185,84,0.3)] scale-[1.02]'
                          : 'text-white/70 hover:text-white hover:bg-white/10'
                      }`}
                    >
                      <Icon size={13} className={isActive ? 'text-black' : 'text-white/60'} />
                      <span>{tab.label}</span>
                    </button>
                  )
                })}
              </div>

              {/* Title & Artist & More */}
              <div className="w-full mt-3.5 flex items-center justify-between">
                <div className="min-w-0 pr-3">
                  <h2 className="text-xl sm:text-2xl font-bold text-white truncate tracking-tight">
                    {currentTrack.title}
                  </h2>
                  <p className="text-xs sm:text-sm font-semibold text-white/60 truncate mt-0.5">
                    {currentTrack.artist}
                  </p>
                </div>
                <button 
                  type="button" 
                  title="Options"
                  className="player-glass-control grid h-8 w-8 place-items-center rounded-full text-white/70 hover:text-white transition cursor-pointer shrink-0"
                >
                  <MoreHorizontal size={16} />
                </button>
              </div>

              {/* Scrubber Progress Bar */}
              <div className="w-full mt-3">
                <div className="relative w-full h-1 bg-white/20 rounded-full cursor-pointer flex items-center group">
                  <input
                    type="range"
                    min="0"
                    max={duration || 30}
                    value={progress}
                    onChange={(event) => seek(event.target.value)}
                    className="absolute inset-0 w-full h-3 -top-1 z-10 cursor-pointer opacity-0"
                  />
                  <div
                    className="h-full bg-white rounded-full group-hover:bg-[#1DB954] transition-colors"
                    style={{ width: `${(progress / (duration || 30)) * 100}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] font-semibold text-white/50 mt-1">
                  <span>{formatDuration(progress * 1000)}</span>
                  <span>-{formatDuration(remainingTime * 1000)}</span>
                </div>
              </div>

              {/* Playback Controls - Smaller & refined matching reference */}
              <div className="flex items-center justify-center gap-7 mt-3">
                <button
                  type="button"
                  onClick={previous}
                  className="text-white/70 hover:text-white transition hover:scale-110 p-1 cursor-pointer"
                  title="Previous"
                >
                  <SkipBack fill="currentColor" size={17} strokeWidth={0} />
                </button>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="grid h-11 w-11 place-items-center rounded-full bg-white text-black transition hover:scale-105 shadow-xl cursor-pointer"
                  title={isPlaying ? "Pause" : "Play"}
                >
                  {isPlaying ? (
                    <Pause fill="currentColor" size={18} strokeWidth={0} />
                  ) : (
                    <Play fill="currentColor" size={18} className="ml-0.5" strokeWidth={0} />
                  )}
                </button>
                <button
                  type="button"
                  onClick={next}
                  className="text-white/70 hover:text-white transition hover:scale-110 p-1 cursor-pointer"
                  title="Next"
                >
                  <SkipForward fill="currentColor" size={17} strokeWidth={0} />
                </button>
              </div>
            </div>

            {/* Right Column: Synchronized Scrolling Lyrics or "Lyrics not available" */}
            <div className="w-full h-[min(45svh,360px)] shrink-0 lg:flex-1 lg:h-full lg:shrink lg:min-h-[320px] lg:max-h-[70vh] flex flex-col justify-center relative">
              {activeTab === 'lyrics' ? (
                loadingLyrics ? (
                  <div className="flex h-full items-center justify-start lg:pl-10 select-none">
                    <div className="flex items-center gap-3 text-white/50">
                      <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                      <span className="text-lg font-bold tracking-wide">Syncing lyrics...</span>
                    </div>
                  </div>
                ) : lyrics && lyrics.length > 0 ? (
                  <div
                    ref={lyricsContainerRef}
                    className="h-full overflow-y-auto scroll-hide py-20 space-y-7 mask-gradient"
                  >
                    {lyrics.map((line, idx) => {
                      const isActive = idx === activeLyricIndex
                      return (
                        <p
                          key={idx}
                          ref={isActive ? activeLyricRef : null}
                          onClick={() => seek(line.time)}
                          className={`text-2xl sm:text-3xl lg:text-[34px] font-extrabold leading-snug cursor-pointer transition-all duration-300 ${
                            isActive
                              ? 'text-white scale-[1.03] origin-left drop-shadow-[0_4px_16px_rgba(255,255,255,0.2)]'
                              : 'text-white/30 hover:text-white/70'
                          }`}
                        >
                          {line.text}
                        </p>
                      )
                    })}
                  </div>
                ) : (
                  <div className="flex h-full items-center justify-start lg:pl-10 select-none">
                    <h3 className="text-3xl sm:text-4xl lg:text-[40px] font-extrabold text-white/40 leading-snug max-w-sm">
                      Lyrics not available for this track yet.
                    </h3>
                  </div>
                )
              ) : activeTab === 'queue' ? (
                <div className="player-glass-panel h-full overflow-y-auto scroll-hide rounded-3xl p-6">
                  <QueuePanel />
                </div>
              ) : (
                <div className="player-glass-panel h-full flex flex-col justify-center items-center text-center rounded-3xl p-8">
                  <BookOpen size={36} className="text-white/50 mb-3" />
                  <h3 className="text-lg font-bold text-white">Behind the Track</h3>
                  <p className="text-xs text-white/70 mt-2 max-w-sm leading-relaxed">
                    "{currentTrack.title}" by {currentTrack.artist}. Curated and streamed seamlessly on SoundScape with adaptive playback and smart AI synchronization.
                  </p>
                </div>
              )}
            </div>

          </main>
        </div>
      )}

      {/* Standard Floating Mini Player - Centered and Reduced Width (max-w-2xl) */}
      {!isFullscreen && (
        <div className={`fixed bottom-[calc(0.75rem+env(safe-area-inset-bottom))] sm:bottom-6 right-0 z-40 flex justify-center pointer-events-none px-3 sm:px-4 transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 ${
          sidebarState === 'full' ? 'left-0 lg:left-64' : sidebarState === 'icons' ? 'left-0 lg:left-[72px]' : 'left-0'
        }`}>
          <footer className="pointer-events-auto bg-[#242424]/95 backdrop-blur-2xl px-3 sm:px-5 py-2 rounded-full border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.5)] w-full max-w-2xl flex items-center justify-between gap-2 sm:gap-4">
            
            {/* Controls - Left */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              <button 
                type="button" 
                onClick={previous} 
                className="text-white/70 hover:text-white transition hidden sm:grid h-7 w-7 place-items-center"
                title="Previous"
              >
                <SkipBack fill="currentColor" size={15} />
              </button>
              <button
                type="button"
                onClick={togglePlay}
                className="grid h-9 w-9 place-items-center rounded-full bg-white text-black transition hover:scale-105 shadow-md shrink-0"
                title={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause fill="currentColor" size={16} /> : <Play fill="currentColor" size={16} className="ml-0.5" />}
              </button>
              <button 
                type="button" 
                onClick={next} 
                className="text-white/70 hover:text-white transition grid h-7 w-7 place-items-center"
                title="Next"
              >
                <SkipForward fill="currentColor" size={15} />
              </button>
            </div>

            {/* Track Info & Progress - Center */}
            <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
              {currentTrack ? (
                <>
                  <div 
                    className="relative h-9 w-9 sm:h-10 sm:w-10 shrink-0 overflow-hidden rounded-lg bg-[#282828] group cursor-pointer shadow-sm"
                    onClick={() => setIsFullscreen(true)}
                    title="Open Fullscreen Player & Lyrics"
                  >
                    {currentTrack.coverArt && (
                      <img src={currentTrack.coverArt} alt="" className="h-full w-full object-cover transition group-hover:brightness-50" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Maximize2 size={12} className="text-white" />
                    </div>
                  </div>
                  <div className="min-w-0 flex flex-col justify-center flex-1">
                    <div className="flex justify-between items-end mb-1">
                      <div className="truncate pr-2 cursor-pointer" onClick={() => setIsFullscreen(true)}>
                        <p className="truncate text-xs font-bold text-white leading-tight hover:underline">{currentTrack.title}</p>
                        <p className="truncate text-[10px] text-white/60 hover:underline hover:text-white mt-0.5">{currentTrack.artist}</p>
                      </div>
                      <span className="text-[10px] text-white/40 hidden md:block shrink-0 font-medium tracking-wide">
                        {formatDuration(progress * 1000)} / {formatDuration((duration || 0) * 1000)}
                      </span>
                    </div>
                    {/* Inline Progress Bar */}
                    <div className="relative w-full h-1 bg-white/10 rounded-full cursor-pointer flex items-center group">
                      <input
                        type="range"
                        min="0"
                        max={duration || 30}
                        value={progress}
                        onChange={(event) => seek(event.target.value)}
                        className="absolute inset-0 w-full h-3 -top-1 z-10 cursor-pointer opacity-0"
                      />
                      <div className="h-full bg-white rounded-full group-hover:bg-[#1DB954] transition-colors" style={{ width: `${(progress / (duration || 30)) * 100}%` }} />
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2.5 w-full">
                  <div className="h-9 w-9 rounded-lg bg-white/5 shrink-0" />
                  <p className="truncate text-xs font-semibold text-white/40">No track playing</p>
                </div>
              )}
            </div>

            {/* Volume & Queue - Right */}
            <div className="hidden sm:flex items-center justify-end gap-2 sm:gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setShowQueue((value) => !value)}
                className={`transition hover:text-white ${showQueue ? 'text-white' : 'text-white/60'}`}
                title="Queue"
              >
                <ListMusic size={15} />
              </button>
              
              <div className="flex items-center gap-2 w-20 lg:w-24 group">
                <button 
                  type="button"
                  onClick={() => setVolume(volume === 0 ? 0.75 : 0)} 
                  className="text-white/70 hover:text-white transition cursor-pointer p-0.5"
                  title={volume === 0 ? "Unmute" : "Mute"}
                >
                  {volume === 0 ? <VolumeX size={15} /> : <Volume2 size={15} />}
                </button>
                <div className="relative w-full h-1.5 bg-white/20 rounded-full cursor-pointer flex items-center">
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={volume}
                    onChange={(event) => setVolume(Number(event.target.value))}
                    className="absolute inset-0 w-full h-4 -top-1 z-10 cursor-pointer opacity-0"
                    title={`Volume ${Math.round(volume * 100)}%`}
                  />
                  {/* Filled Volume Level - Vibrant SoundScape Green */}
                  <div 
                    className="h-full bg-[#1DB954] hover:bg-[#1ed760] rounded-full transition-all relative" 
                    style={{ width: `${volume * 100}%` }}
                  >
                    {/* Thumb circle on hover */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </div>
      )}
    </>
  )
}
