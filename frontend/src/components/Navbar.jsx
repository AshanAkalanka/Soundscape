import { NavLink, useNavigate } from 'react-router-dom'
import { SearchBar } from './SearchBar'
import { Logo } from './Logo'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/formatters'
import { LogOut } from 'lucide-react'

export const Navbar = ({ toggleSidebar, sidebarExpanded }) => {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header className="sticky top-0 z-20 bg-transparent px-4 py-3 border-none shadow-none lg:px-8 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300">
      {/* Top Row for Mobile (Hamburger + Logo + Profile) / Left Section for Desktop */}
      <div className="flex w-full md:w-auto items-center justify-between md:justify-start gap-3">
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleSidebar} 
            title="Menu"
            aria-controls="app-sidebar"
            aria-expanded={sidebarExpanded}
            className="grid h-10 w-10 place-items-center rounded-full hover:scale-105 transition hover:bg-white/10 text-white lg:hidden"
          >
            <span className="material-symbols-outlined text-[19px]">menu</span>
          </button>
          <div className="md:hidden">
            <Logo to="/home" size="sm" showText={false} />
          </div>
        </div>
        
        {/* Mobile Profile Icon */}
        <div className="md:hidden flex items-center">
          <NavLink
            to="/profile"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/5 border border-white/10 text-xs font-bold text-white shadow-md overflow-hidden"
          >
            {user?.profileImage ? (
              <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
            ) : (
              getInitials(user?.name)
            )}
          </NavLink>
        </div>
      </div>
      
      {/* Search Bar - Full width on mobile, max-width on desktop */}
      <div className="flex-1 w-full max-w-xl">
        <SearchBar />
      </div>

      {/* Desktop Profile & Logout */}
      <div className="hidden md:flex items-center gap-2.5">
        <NavLink
          to="/settings"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/5 border border-white/10 hover:scale-105 transition text-xs font-bold text-white shadow-md overflow-hidden hover:border-white/30 hover:bg-white/10"
          title="Settings"
        >
          <span className="material-symbols-outlined text-[17px] text-muted hover:text-white transition">settings</span>
        </NavLink>
        <NavLink
          to="/profile"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/5 border border-white/10 hover:scale-105 transition text-xs font-bold text-white shadow-md overflow-hidden hover:border-white/30 hover:bg-white/10"
          title="Profile"
        >
          {user?.profileImage ? (
            <img src={user.profileImage} alt="" className="h-full w-full object-cover" />
          ) : (
            getInitials(user?.name)
          )}
        </NavLink>
        <button
          type="button"
          onClick={handleLogout}
          className="grid h-8 w-8 place-items-center rounded-full hover:scale-105 transition hover:bg-white/10 group"
          title="Logout"
        >
          <LogOut size={15} className="text-muted hover:text-white transition" />
        </button>
      </div>

      {/* Mobile Nav */}
      <nav className="flex gap-2 overflow-x-auto pb-1 lg:hidden scroll-hide">
        {[
          ['Home', '/home'],
          ['Search', '/search'],
          ['Favorites', '/favorites'],
          ['AI', '/chat'],
          ['History', '/history'],
        ].map(([label, to]) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
                isActive ? 'bg-white text-black shadow-md' : 'bg-white/5 border border-white/10 text-white hover:bg-white/10'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  )
}
