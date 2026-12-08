import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from '../hooks/useDebounce'
import { musicService } from '../services/musicService'
import { normalizeSearchResults } from '../utils/normalizers'
import { Search } from 'lucide-react'

export const SearchBar = ({ autoFocus = false }) => {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [textSuggestions, setTextSuggestions] = useState([])
  const [topItems, setTopItems] = useState([])
  const containerRef = useRef(null)
  const debouncedQuery = useDebounce(query, 200)

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    const q = debouncedQuery.trim()
    if (q.length < 2) {
      setTextSuggestions([])
      setTopItems([])
      return
    }

    let active = true

    // 1. Fetch autocomplete query suggestions (matching YouTube Music style)
    musicService.suggest(q)
      .then((data) => {
        if (!active) return
        const list = Array.isArray(data?.suggestions) ? data.suggestions : []
        setTextSuggestions(list)
      })
      .catch(() => {
        if (active) setTextSuggestions([])
      })

    // 2. Fetch top suggestions items (tracks/albums)
    musicService.search(q)
      .then((data) => {
        if (!active) return
        const normalized = normalizeSearchResults(data)
        setTopItems(normalized.tracks.slice(0, 2))
      })
      .catch(() => {
        if (active) setTopItems([])
      })

    setIsOpen(true)

    return () => {
      active = false
    }
  }, [debouncedQuery])

  const handleSelectQuery = (selectedQuery) => {
    setQuery(selectedQuery)
    setIsOpen(false)
    navigate(`/search?q=${encodeURIComponent(selectedQuery)}`)
  }

  const handleSelectTrack = (trackId) => {
    setIsOpen(false)
    navigate(`/song/${trackId}`)
  }

  const submit = (event) => {
    event.preventDefault()
    if (query.trim()) {
      setIsOpen(false)
      navigate(`/search?q=${encodeURIComponent(query.trim())}`)
    }
  }

  const hasResults = textSuggestions.length > 0 || topItems.length > 0

  return (
    <div ref={containerRef} className="relative w-full max-w-xl group">
      <form onSubmit={submit}>
        <div className="relative flex items-center">
          <Search size={16} className="absolute left-3.5 text-muted group-focus-within:text-white transition" />
          <input
            autoFocus={autoFocus}
            value={query}
            onFocus={() => {
              if (query.trim().length >= 2) setIsOpen(true)
            }}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search songs, albums, artists..."
            className="h-10 w-full rounded-full bg-[#242424] pl-10 pr-4 text-xs font-semibold text-white placeholder-muted/80 outline-none transition focus:bg-[#2a2a2a] focus:ring-1 focus:ring-white/20 hover:bg-[#2a2a2a]"
          />
        </div>
      </form>

      {/* YouTube Music style Search Autocomplete Dropdown */}
      {isOpen && hasResults ? (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl bg-[#212121] py-2 shadow-2xl border border-white/10 animate-fade-in">
          {/* Query Suggestions List with Magnifier icon */}
          {textSuggestions.map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSelectQuery(item)}
              className="w-full flex items-center gap-3.5 px-4 py-2.5 text-left transition hover:bg-white/10"
            >
              <Search size={15} className="text-muted shrink-0" />
              <span className="text-xs font-bold text-white truncate">
                {item}
              </span>
            </button>
          ))}

          {/* Top Suggestions Section Header & Items */}
          {topItems.length > 0 && (
            <div className="mt-1 pt-2 border-t border-white/10">
              <p className="px-4 py-1 text-[10px] font-extrabold uppercase tracking-widest text-muted">
                TOP SUGGESTIONS
              </p>
              {topItems.map((track) => (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleSelectTrack(track.id)}
                  className="w-full flex items-center gap-3 px-4 py-2 text-left transition hover:bg-white/10"
                >
                  <img
                    src={track.coverArt}
                    alt=""
                    className="h-9 w-9 rounded-lg object-cover shrink-0 shadow-sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-white truncate uppercase">
                      {track.title}
                    </p>
                    <p className="text-[11px] text-muted truncate">
                      {track.artist || 'Song'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  )
}
