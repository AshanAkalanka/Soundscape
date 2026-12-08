import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlbumCard, ArtistCard, SongCard } from '../components/Cards'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { musicService } from '../services/musicService'
import { normalizeSearchResults } from '../utils/normalizers'
import { BROWSE_CATEGORIES } from '../data/musicCategories'

export const SearchPage = () => {
  const [params] = useSearchParams()
  const query = params.get('q') || ''
  const [results, setResults] = useState({ tracks: [], artists: [], albums: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const runSearch = async () => {
      setLoading(true)
      setError('')
      try {
        const data = query ? await musicService.search(query) : await musicService.popular(100, 'en')
        setResults(normalizeSearchResults(data))
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    runSearch()
  }, [query])

  const genres = BROWSE_CATEGORIES

  return (
    <div className="space-y-6 font-sans">
      {loading ? (
        <div className="flex min-h-[45vh] items-center justify-center py-12">
          <LoadingSpinner label="Loading artist..." />
        </div>
      ) : null}
      {error ? <ErrorState message={error} /> : null}
      
      {!query && !loading && !error && (
        <section className="space-y-3 pt-2">
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Browse all</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {genres.map((genre, index) => (
              <div key={genre.name} className="animate-fade-in" style={{ animationDelay: `${index * 25}ms` }}>
                <Link 
                  to={`/search?q=${encodeURIComponent(genre.searchQuery)}`} 
                  className={`${genre.color} block rounded-2xl p-3.5 h-24 relative overflow-hidden cursor-pointer hover:scale-[1.03] transition-transform shadow-md`}
                >
                  <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">{genre.name}</h3>
                  <div className="absolute -bottom-2 -right-4 w-16 h-16 bg-black/25 rounded-full blur-lg mix-blend-overlay"></div>
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {!loading && !error ? (
        <div className="space-y-8">
          {results.tracks.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">
                {query ? 'Songs' : 'Most Popular Tracks'}
              </h2>
              {!query && <p className="text-sm text-white/60">Top 100 English songs</p>}
              <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                {results.tracks.map((track, index) => (
                  <div key={track.id} className="animate-fade-in" style={{ animationDelay: `${index * 25}ms` }}>
                    <SongCard track={track} queue={results.tracks.slice(index + 1)} compact />
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.artists.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Artists</h2>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {results.artists.map((artist, index) => (
                  <div key={artist.id} className="animate-fade-in" style={{ animationDelay: `${index * 25}ms` }}>
                    <ArtistCard artist={artist} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {results.albums.length > 0 && (
            <section className="space-y-3">
              <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Albums</h2>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {results.albums.map((album, index) => (
                  <div key={album.id} className="animate-fade-in" style={{ animationDelay: `${index * 25}ms` }}>
                    <AlbumCard album={album} />
                  </div>
                ))}
              </div>
            </section>
          )}
          
          {!results.tracks.length && !results.artists.length && !results.albums.length && (
            <EmptyState 
              title={`No results found for "${query}"`} 
              description="Please make sure your words are spelled correctly or use different keywords." 
            />
          )}
        </div>
      ) : null}
    </div>
  )
}
