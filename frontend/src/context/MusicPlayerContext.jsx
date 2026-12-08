import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api } from '../services/api'
import { normalizeTrack, trackPayload } from '../utils/normalizers'
import { useAuth } from './AuthContext'

const MusicPlayerContext = createContext(null)

const loadYouTubeAPI = () =>
  new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve(window.YT)
      return
    }

    const previousReady = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.()
      resolve(window.YT)
    }

    if (!document.getElementById('youtube-iframe-api')) {
      const script = document.createElement('script')
      script.id = 'youtube-iframe-api'
      script.src = 'https://www.youtube.com/iframe_api'
      document.body.appendChild(script)
    }
  })

export const MusicPlayerProvider = ({ children }) => {
  const { isAuthenticated } = useAuth()
  const youtubePlayerRef = useRef(null)
  const youtubeContainerRef = useRef(null)
  const progressTimerRef = useRef(null)
  const queueRef = useRef([])
  const historyRef = useRef([])
  const [currentTrack, setCurrentTrack] = useState(null)
  const [queue, setQueue] = useState([])
  const [isPlaying, setIsPlaying] = useState(false)
  const [volume, setVolume] = useState(0.75)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(0)
  const [history, setHistory] = useState(() => JSON.parse(localStorage.getItem('recentlyPlayed') || '[]'))

  useEffect(() => {
    if (!isAuthenticated) return
    api
      .get('/auth/history')
      .then(({ data }) => {
        if (Array.isArray(data) && data.length > 0) {
          setHistory(data.map(normalizeTrack))
        }
      })
      .catch(() => {})
  }, [isAuthenticated])

  const clearProgressTimer = () => {
    if (progressTimerRef.current) {
      window.clearInterval(progressTimerRef.current)
      progressTimerRef.current = null
    }
  }

  const startYoutubeProgress = () => {
    clearProgressTimer()
    progressTimerRef.current = window.setInterval(() => {
      const player = youtubePlayerRef.current
      if (!player?.getCurrentTime) return
      setProgress(player.getCurrentTime())
      setDuration(player.getDuration() || 0)
    }, 100)
  }

  const playNextFromQueue = () => {
    const [upNext, ...rest] = queueRef.current
    if (upNext) {
      queueRef.current = rest
      setQueue(rest)
      playTrack(upNext, rest)
    } else {
      setIsPlaying(false)
    }
  }

  const ensureYoutubePlayer = async (videoId) => {
    const YT = await loadYouTubeAPI()

    if (!youtubeContainerRef.current) {
      youtubeContainerRef.current = document.createElement('div')
      youtubeContainerRef.current.id = 'youtube-player-host'
      youtubeContainerRef.current.style.display = 'none'
      document.body.appendChild(youtubeContainerRef.current)
    }

    if (youtubePlayerRef.current?.loadVideoById) {
      youtubePlayerRef.current.loadVideoById(videoId)
      youtubePlayerRef.current.setVolume(volume * 100)
      startYoutubeProgress()
      return
    }

    youtubePlayerRef.current = new YT.Player(youtubeContainerRef.current, {
      height: '0',
      width: '0',
      videoId,
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        rel: 0,
      },
      events: {
        onReady: (event) => {
          event.target.setVolume(volume * 100)
          event.target.playVideo()
          setDuration(event.target.getDuration() || 0)
          startYoutubeProgress()
        },
        onStateChange: (event) => {
          if (event.data === YT.PlayerState.PLAYING) {
            setIsPlaying(true)
            startYoutubeProgress()
          }
          if (event.data === YT.PlayerState.PAUSED) {
            setIsPlaying(false)
          }
          if (event.data === YT.PlayerState.ENDED) {
            setIsPlaying(false)
            playNextFromQueue()
          }
        },
      },
    })
  }

  useEffect(() => {
    if (youtubePlayerRef.current?.setVolume) {
      youtubePlayerRef.current.setVolume(volume * 100)
    }
  }, [volume])

  useEffect(() => {
    localStorage.setItem('recentlyPlayed', JSON.stringify(history))
  }, [history])

  useEffect(() => {
    queueRef.current = queue
  }, [queue])

  useEffect(() => {
    historyRef.current = history
  }, [history])

  const addToHistory = (track) => {
    setHistory((items) => [track, ...items.filter((item) => item.id !== track.id)].slice(0, 30))
    if (isAuthenticated) {
      api.post('/auth/history', trackPayload(track)).catch(() => {})
    }
  }

  const playTrack = async (track, nextQueue = []) => {
    if (!track?.youtubeVideoId) return

    setCurrentTrack(track)
    setQueue(nextQueue)
    queueRef.current = nextQueue
    addToHistory(track)
    setProgress(0)

    try {
      await ensureYoutubePlayer(track.youtubeVideoId)
      setIsPlaying(true)
    } catch {
      setIsPlaying(false)
    }
  }

  const togglePlay = async () => {
    const player = youtubePlayerRef.current
    if (!player?.getPlayerState || !currentTrack?.youtubeVideoId) return

    if (isPlaying) {
      player.pauseVideo()
      setIsPlaying(false)
    } else {
      player.playVideo()
      setIsPlaying(true)
    }
  }

  const pause = () => {
    youtubePlayerRef.current?.pauseVideo?.()
    setIsPlaying(false)
  }

  const next = () => {
    playNextFromQueue()
  }

  const previous = () => {
    const player = youtubePlayerRef.current
    if (player?.getCurrentTime && player.getCurrentTime() > 4) {
      player.seekTo(0, true)
      setProgress(0)
      return
    }

    const index = historyRef.current.findIndex((item) => item.id === currentTrack?.id)
    const previousTrack = historyRef.current[index + 1]
    if (previousTrack) playTrack(previousTrack, queueRef.current)
  }

  const seek = (value) => {
    const nextValue = Number(value)
    youtubePlayerRef.current?.seekTo?.(nextValue, true)
    setProgress(nextValue)
  }

  const enqueue = (track) => setQueue((items) => [...items, track])
  const clearQueue = () => setQueue([])

  useEffect(() => () => clearProgressTimer(), [])

  useEffect(() => {
    window.__soundscapePlayer = {
      playTrack,
      setCurrentTrack,
      setIsPlaying,
      setProgress,
      setDuration,
    }
    return () => {
      delete window.__soundscapePlayer
    }
  }, [playTrack])

  const value = useMemo(
    () => ({
      currentTrack,
      queue,
      isPlaying,
      volume,
      progress,
      duration,
      history,
      playTrack,
      togglePlay,
      pause,
      next,
      previous,
      seek,
      setVolume,
      enqueue,
      clearQueue,
    }),
    [currentTrack, queue, isPlaying, volume, progress, duration, history],
  )

  return <MusicPlayerContext.Provider value={value}>{children}</MusicPlayerContext.Provider>
}

export const useMusicPlayer = () => useContext(MusicPlayerContext)
