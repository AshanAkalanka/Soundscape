import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { Home, Search, Heart, ListMusic, Sparkles, History, User, Plus, Settings, ChevronDown } from 'lucide-react'
import { usePlaylists } from '../context/PlaylistsContext'

const navItems = [
  ['Home', '/home', Home],
  ['Search', '/search', Search],
  ['Favorites', '/favorites', Heart],
  ['Playlists', '/playlists', ListMusic],
  ['AI Assistant', '/chat', Sparkles],
  ['History', '/history', History],
  ['Settings', '/settings', Settings],
  ['Profile', '/profile', User],
]

export const Sidebar = ({ sidebarState, setSidebarState }) => {
  const { playlists } = usePlaylists()
  const [playlistsOpen, setPlaylistsOpen] = useState(true)

  const isFull = sidebarState === 'full'
  const isIcons = sidebarState === 'icons'
  const closeOnMobile = () => {
    if (window.innerWidth < 1024) setSidebarState('hidden')
  }

  return (
    <>
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[45] bg-black/60 transition-opacity duration-300 ease-out motion-reduce:duration-0 lg:hidden ${isFull ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
        onClick={() => setSidebarState('hidden')}
      />
      <aside id="app-sidebar" aria-label="Main navigation" className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-x-hidden bg-[#121212] px-4 py-5 transition-[transform,width,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 max-lg:overflow-y-auto lg:overflow-y-hidden ${
        isFull ? 'translate-x-0 lg:w-64 lg:px-4' : isIcons ? '-translate-x-full lg:translate-x-0 lg:w-[72px] lg:px-2' : '-translate-x-full lg:w-[72px] lg:px-2'
      }`}>
        <div className={`mb-4 flex items-center transition-[padding,gap] duration-300 ${isFull ? 'justify-start gap-3.5 px-2' : 'justify-center gap-0 px-0'}`}>
          <button 
            type="button"
            onClick={() => setSidebarState(isFull ? (window.innerWidth < 1024 ? 'hidden' : 'icons') : 'full')}
            title={isFull ? "Collapse sidebar" : "Expand sidebar"}
            aria-controls="app-sidebar"
            aria-expanded={isFull}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full hover:scale-105 transition hover:bg-white/10 text-white"
          >
            <span className="material-symbols-outlined text-[19px]">menu</span>
          </button>
          <Link
            to="/home"
            onClick={closeOnMobile}
            tabIndex={isFull ? 0 : -1}
            aria-hidden={!isFull}
            className={`flex items-center overflow-hidden whitespace-nowrap text-lg font-bold tracking-tight text-white transition-[max-width,opacity] duration-200 hover:opacity-90 ${isFull ? 'max-w-40 opacity-100' : 'pointer-events-none max-w-0 opacity-0'}`}
            title="SoundScape"
          >
            SoundScape
          </Link>
        </div>

        {/* Navigation Items (14px font size) */}
        <nav className="space-y-1">
          {navItems.map(([label, to, Icon]) => (
            <NavLink
              key={to}
              to={to}
              onClick={closeOnMobile}
              title={label}
              aria-label={label}
              className={({ isActive }) =>
                `group flex items-center rounded-lg py-2.5 font-semibold transition-[padding,gap,background-color,color] duration-300 ${
                  isFull ? 'gap-3.5 px-3' : 'gap-0 px-[18.5px]'
                } ${isActive ? 'text-white bg-white/5' : 'text-muted hover:text-white hover:bg-white/5'}`
              }
            >
              <Icon size={19} className="shrink-0 transition group-hover:text-white" strokeWidth={2} />
              <span aria-hidden="true" className={`overflow-hidden whitespace-nowrap text-[14px] font-semibold tracking-wide transition-[max-width,opacity] duration-200 ${isFull ? 'max-w-40 opacity-100' : 'max-w-0 opacity-0'}`}>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Playlists in expanded sidebar with PLAYLISTS v accordion header and 14px font */}
          <div inert={!isFull} aria-hidden={!isFull} className={`mt-4 flex min-h-0 flex-1 flex-col border-t border-white/10 px-3 pt-3 transition-opacity duration-200 ${isFull ? 'opacity-100 delay-100' : 'pointer-events-none opacity-0'}`}>
            <div className="flex items-center justify-between text-muted mb-2 w-full select-none">
              <button
                type="button"
                onClick={() => setPlaylistsOpen((prev) => !prev)}
                className="flex items-center gap-2 group cursor-pointer text-left hover:text-white transition"
                title={playlistsOpen ? "Collapse playlists" : "Expand playlists"}
              >
                <span className="font-bold text-[12px] tracking-wider text-muted group-hover:text-white uppercase">
                  Playlists
                </span>
                <ChevronDown
                  size={14}
                  className={`text-muted group-hover:text-white transition-transform duration-200 ${
                    playlistsOpen ? 'rotate-0' : '-rotate-90'
                  }`}
                />
              </button>
              <NavLink
                to="/playlists"
                onClick={closeOnMobile}
                className="hover:text-white transition hover:scale-110 shrink-0 bg-white/5 rounded-full p-1 text-muted"
                title="Create playlist"
              >
                <Plus size={14} />
              </NavLink>
            </div>
            
            {playlistsOpen && (
              <div className="space-y-1 overflow-y-auto scroll-hide flex-1 pb-24 transition-all duration-200">
                {playlists.map((playlist) => {
                  const latestTrack = [...(playlist.tracks || [])].reverse().find(t => t.coverArt)
                  const cover = latestTrack?.coverArt
                  return (
                    <NavLink
                      key={playlist._id}
                      to={`/playlist/${playlist._id}`}
                      onClick={closeOnMobile}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 truncate rounded-xl px-2.5 py-1.5 text-[14px] font-medium transition ${
                          isActive
                            ? 'bg-[#1DB954]/15 text-[#1DB954] font-semibold'
                            : 'text-neutral-400 hover:text-white hover:bg-white/5'
                        }`
                      }
                      title={playlist.name}
                    >
                      {cover ? (
                        <img src={cover} alt="" className="h-4 w-4 rounded object-cover shrink-0" />
                      ) : (
                        <ListMusic size={15} className="shrink-0 opacity-70" />
                      )}
                      <span className="truncate">{playlist.name}</span>
                    </NavLink>
                  )
                })}
                {!playlists.length && (
                  <p className="px-2 py-2 text-[14px] text-muted italic">No playlists yet</p>
                )}
              </div>
            )}
          </div>
      </aside>
    </>
  )
}
