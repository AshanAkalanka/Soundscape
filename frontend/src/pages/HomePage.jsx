import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { freeImages } from '../assets/freeImages'
import qrImage from '../assets/qr.png'
import mobileImage from '../assets/mobile.png'
import { SongCard } from '../components/Cards'
import { EmptyState } from '../components/EmptyState'
import { ErrorState } from '../components/ErrorState'
import { SkeletonGrid } from '../components/Skeleton'
import { useAuth } from '../context/AuthContext'
import { BROWSE_CATEGORIES, HOME_CATEGORIES } from '../data/musicCategories'
import { musicService } from '../services/musicService'
import { normalizeTrack } from '../utils/normalizers'
import { Check, ChevronLeft, ChevronRight } from 'lucide-react'

const BATCH_SIZE = 4
const TRACKS_PER_CATEGORY = 12

const buildCategoryList = (favoriteGenres) => {
  const base = [...HOME_CATEGORIES]
  if (favoriteGenres && favoriteGenres.length > 0) {
    const forYou = {
      id: 'foryou',
      title: 'Recommended For You',
      query: `${favoriteGenres.slice(0, 3).join(' ')} hits official music video`,
      searchQuery: favoriteGenres.join(' '),
      featured: true,
    }
    return [forYou, ...base]
  }
  return base
}

const fetchCategoryTracks = async (category) => {
  try {
    const data = await musicService.recommendations(category.query, TRACKS_PER_CATEGORY)
    const trackItems = data?.tracks?.items ?? data?.tracks ?? (Array.isArray(data) ? data : [])
    return {
      id: category.id,
      title: category.title,
      searchQuery: category.searchQuery || category.query,
      tracks: trackItems.map(normalizeTrack),
    }
  } catch {
    return {
      id: category.id,
      title: category.title,
      searchQuery: category.searchQuery || category.query,
      tracks: [],
    }
  }
}

// YouTube Music-style Carousel Row with scroll buttons
const CarouselSection = ({ title, linkTo, children }) => {
  const containerRef = useRef(null)

  const scroll = (offset) => {
    if (containerRef.current) {
      containerRef.current.scrollBy({ left: offset, behavior: 'smooth' })
    }
  }

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <Link to={linkTo} className="group flex items-center gap-2 hover:underline">
          <h2 className="text-base sm:text-lg font-bold text-white tracking-tight group-hover:text-white">
            {title}
          </h2>
        </Link>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => scroll(-380)}
            title="Previous"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition shadow-sm"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => scroll(380)}
            title="Next"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-white/70 hover:text-white transition shadow-sm"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>
      <div
        ref={containerRef}
        className="flex gap-4 sm:gap-5 overflow-x-auto pb-3 pt-1 scroll-hide snap-x scroll-smooth"
      >
        {children}
      </div>
    </section>
  )
}

let cachedCategories = null

export const HomePage = () => {
  const { user } = useAuth()
  const [categories, setCategories] = useState(() => cachedCategories || [])
  const [loadingCategories, setLoadingCategories] = useState(() => !cachedCategories)
  const [error, setError] = useState('')

  const loadHome = async (force = false) => {
    if (!force && cachedCategories?.length) {
      return
    }
    setError('')
    if (!cachedCategories) setLoadingCategories(true)

    const categoryList = buildCategoryList(user?.favoriteGenres)

    try {
      const allCategories = []
      for (let index = 0; index < categoryList.length; index += BATCH_SIZE) {
        const batch = categoryList.slice(index, index + BATCH_SIZE)
        const batchResults = await Promise.all(batch.map(fetchCategoryTracks))
        const valid = batchResults.filter((category) => category.tracks.length > 0)
        allCategories.push(...valid)
        setCategories([...allCategories])
      }
      cachedCategories = allCategories
    } catch (err) {
      if (!cachedCategories) setError(err.message)
    } finally {
      setLoadingCategories(false)
    }
  }

  useEffect(() => {
    loadHome()
  }, [user?.favoriteGenres?.join(',')])

  const totalSongs = categories.reduce((sum, cat) => sum + cat.tracks.length, 0)

  return (
    <div className="space-y-8 font-sans">
      {/* Hero Header */}
      <section className="relative -mx-4 -mt-6 px-6 pt-8 pb-8 overflow-hidden bg-transparent lg:-mx-8">
        <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center md:items-end max-w-5xl">
          <div className="h-36 w-36 sm:h-44 sm:w-44 shrink-0 overflow-hidden shadow-2xl rounded-2xl bg-[#181818]">
            <img src={freeImages.homeHero} alt="Featured playlist" className="h-full w-full object-cover" />
          </div>
          <div className="flex-1 pb-2 text-center md:text-left flex flex-col items-center md:items-start">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1ed760]">Curated Hits</span>
            <h1 className="mt-1 text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">Discover Music</h1>
            <p className="mt-2 text-xs sm:text-sm font-medium text-white/70 flex items-center justify-center md:justify-start gap-2">
              Popular Songs <span className="text-white/30">•</span> {totalSongs} tracks
            </p>
          </div>
        </div>
      </section>

      <div className="relative z-20 space-y-8 -mt-6">
        {error ? <ErrorState message={error} onRetry={() => loadHome(true)} /> : null}

        {/* Top Browse Categories Grid */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-white tracking-tight">Browse Categories</h2>
            <Link to="/search" className="text-xs font-semibold text-white/60 hover:text-white transition">
              Show all
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {BROWSE_CATEGORIES.slice(0, 12).map((cat, idx) => (
              <Link
                key={cat.name}
                to={`/search?q=${encodeURIComponent(cat.searchQuery)}`}
                className={`${cat.color} block rounded-2xl p-3.5 h-20 sm:h-22 relative overflow-hidden cursor-pointer hover:scale-[1.03] transition-transform shadow-md animate-fade-in`}
                style={{ animationDelay: `${idx * 20}ms` }}
              >
                <h3 className="text-xs sm:text-sm font-bold text-white tracking-tight">{cat.name}</h3>
                <div className="absolute -bottom-2 -right-4 w-16 h-16 bg-black/25 rounded-full blur-lg mix-blend-overlay"></div>
              </Link>
            ))}
          </div>
        </section>

        {/* Category Playlists Carousels - Only Songs */}
        {categories.map((category) => (
          <CarouselSection 
            key={category.id} 
            title={category.title} 
            linkTo={`/search?q=${encodeURIComponent(category.searchQuery)}`}
          >
            {category.tracks.slice(0, TRACKS_PER_CATEGORY).map((track, index) => (
              <div 
                key={track.id || index} 
                className="w-36 sm:w-44 shrink-0 snap-start animate-fade-in" 
                style={{ animationDelay: `${index * 40}ms` }}
              >
                <SongCard track={track} queue={category.tracks.slice(index + 1)} compact={false} />
              </div>
            ))}
          </CarouselSection>
        ))}

        {loadingCategories && !categories.length ? (
          <div className="space-y-8">
            <section className="space-y-3">
              <div className="h-6 bg-[#181818] w-40 rounded animate-pulse" />
              <SkeletonGrid count={6} />
            </section>
            <section className="space-y-3">
              <div className="h-6 bg-[#181818] w-40 rounded animate-pulse" />
              <SkeletonGrid count={6} />
            </section>
          </div>
        ) : null}

        {!loadingCategories && !categories.length && !error ? (
          <EmptyState
            title="No songs loaded"
            description="Try refreshing the page."
            action={
              <button 
                type="button" 
                onClick={() => loadHome(true)} 
                className="rounded-full bg-[#1DB954] hover:bg-[#1ed760] px-5 py-2 text-xs font-bold text-black transition"
              >
                Refresh
              </button>
            }
          />
        ) : null}
      </div>

      <section aria-labelledby="about-soundscape" className="pt-16 pb-6 sm:pt-24 sm:pb-12">
        <div className="mx-auto grid max-w-5xl items-start gap-8 md:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] md:gap-12 lg:gap-14 lg:px-6 xl:px-8">
          <div>
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#1ed760]">About SoundScape</p>
            <h2 id="about-soundscape" className="mt-5 max-w-md text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
              A better way to find your sound
            </h2>
          </div>
          <div className="space-y-6 text-base leading-8 text-neutral-300 sm:text-lg sm:leading-9">
            <p>
              SoundScape brings music discovery, your favorite songs, and personal playlists together in one place. Find the tracks that fit your mood and keep listening without losing your flow.
            </p>
            <p>
              Explore artists and albums, build a library that feels like yours, and get fresh ideas from the AI assistant whenever you want something new to hear.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="mobile-app-download" className="py-10 sm:py-14 lg:py-20">
        <div className="mx-auto grid max-w-5xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-10 lg:px-6 xl:px-8">
          <div className="min-w-0">
            <h2 id="mobile-app-download" className="text-[1.625rem] font-bold leading-tight tracking-tight text-white sm:text-[2rem] lg:text-[2.125rem]">
              Your music, everywhere{' '}
              <span className="block text-[#1ed760]">Right in your pocket</span>
            </h2>
            <p className="mt-7 max-w-2xl text-[0.9375rem] leading-7 text-neutral-300 sm:text-base sm:leading-8">
              Take your favorite tracks and playlists with you. Browse new music and keep your listening close, wherever the day takes you.
            </p>

            <ul className="mt-9 grid gap-3 sm:grid-cols-2" aria-label="Mobile app features">
              {['Discover new music', 'Save favorite tracks', 'Build your playlists', 'Listen on the go'].map((feature) => (
                <li key={feature} className="flex items-center gap-3 rounded-xl border border-white/15 px-4 py-3 text-sm font-medium text-white/90 sm:text-[0.9375rem]">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#1DB954] text-black"><Check size={13} strokeWidth={3} /></span>
                  {feature}
                </li>
              ))}
            </ul>

            <div className="mt-12 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <img src={qrImage} alt="Mobile app download QR code" className="h-32 w-32 shrink-0 bg-white object-contain" loading="lazy" />
              <div>
                <h3 className="text-lg font-bold text-white">Scan QR Code to Download</h3>
                <p className="mt-2 max-w-md text-sm leading-6 text-neutral-400 sm:text-[0.9375rem]">Point your phone camera at the QR code to get the SoundScape mobile app.</p>
                <div className="mt-5 flex flex-wrap gap-3" aria-label="Mobile app stores">
                  <div className="flex min-h-14 items-center gap-3 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2 text-white">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 shrink-0 fill-current">
                      <path d="M17.05 12.54c-.03-3.04 2.48-4.51 2.59-4.59-1.41-2.06-3.6-2.35-4.38-2.37-1.86-.2-3.67 1.1-4.61 1.1-.95 0-2.39-1.07-3.93-1.04-2.02.03-3.87 1.18-4.91 3.01-2.1 3.65-.54 9.04 1.51 12.01 1 1.46 2.19 3.09 3.75 3.03 1.5-.06 2.07-.97 3.88-.97 1.82 0 2.33.97 3.92.93 1.63-.02 2.65-1.48 3.64-2.95 1.15-1.68 1.63-3.31 1.65-3.4-.04-.01-3.12-1.19-3.15-4.63ZM14.08 3.73c.82-1 1.38-2.39 1.23-3.73-1.18.05-2.61.79-3.46 1.78-.76.88-1.43 2.29-1.25 3.61 1.32.1 2.67-.67 3.48-1.66Z" />
                    </svg>
                    <span className="leading-tight"><span className="block text-[10px] uppercase tracking-wider text-neutral-400">Download on the</span><span className="block text-sm font-bold">App Store</span></span>
                  </div>
                  <div className="flex min-h-14 items-center gap-3 rounded-xl border border-white/20 bg-white/[0.04] px-4 py-2 text-white">
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 shrink-0">
                      <path d="M3 2.8v18.4l9.4-9.2L3 2.8Z" fill="#4285F4" />
                      <path d="m3 2.8 11.7 6.6-2.3 2.6L3 2.8Z" fill="#34A853" />
                      <path d="m12.4 12 2.3 2.6L3 21.2 12.4 12Z" fill="#EA4335" />
                      <path d="m14.7 9.4 5.1 2.9a.7.7 0 0 1 0 1.2l-5.1 2.9-2.3-4.4 2.3-2.6Z" fill="#FBBC04" />
                    </svg>
                    <span className="leading-tight"><span className="block text-[10px] uppercase tracking-wider text-neutral-400">Get it on</span><span className="block text-sm font-bold">Google Play</span></span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex min-w-0 justify-center lg:justify-end">
            <img src={mobileImage} alt="Mobile app phone preview" className="h-auto w-full max-w-[280px] object-contain sm:max-w-[320px] lg:max-w-[340px]" loading="lazy" />
          </div>
        </div>
      </section>
    </div>
  )
}
