import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { MusicPlayer } from '../components/MusicPlayer'
import { Navbar } from '../components/Navbar'
import { Sidebar } from '../components/Sidebar'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

export const AppLayout = () => {
  const { isAuthenticated, loading } = useAuth()
  const [sidebarState, setSidebarState] = useState('icons')
  const location = useLocation()

  const isHome = location.pathname === '/home' || location.pathname === '/'
  const isChat = location.pathname === '/chat'

  if (loading) return <div className="min-h-screen bg-black grid place-items-center"><LoadingSpinner label="Restoring session" /></div>
  if (!isAuthenticated) return <Navigate to="/login" replace />

  return (
    <div className="h-[100dvh] bg-black flex flex-col overflow-hidden">
      <div className="flex flex-1 overflow-hidden min-h-0">
        <Sidebar sidebarState={sidebarState} setSidebarState={setSidebarState} />
        <div className={`flex-1 flex flex-col min-w-0 min-h-0 transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:duration-0 ${sidebarState === 'full' ? 'lg:pl-64' : sidebarState === 'icons' ? 'lg:pl-[72px]' : 'lg:pl-0'}`}>
          <main className={`relative flex-1 flex flex-col min-w-0 min-h-0 ${isChat ? 'overflow-hidden h-full' : 'overflow-y-auto overflow-x-hidden scroll-hide'}`}>
            {/* Soft, atmospheric top gradient - Home page only */}
            {isHome && (
              <div 
                aria-hidden="true"
                className="absolute top-0 left-0 right-0 h-[290px] pointer-events-none z-0 overflow-hidden select-none"
              >
                <div 
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(to bottom, rgba(20, 52, 65, 0.65) 0%, rgba(16, 42, 52, 0.42) 32%, rgba(11, 28, 35, 0.2) 65%, transparent 100%)',
                  }}
                />
                <div 
                  className="absolute inset-0 opacity-65"
                  style={{
                    background: 'radial-gradient(ellipse 70% 220px at 50% 0px, rgba(45, 95, 115, 0.5) 0%, rgba(16, 42, 52, 0.2) 60%, transparent 100%)',
                  }}
                />
              </div>
            )}

            <div className={`relative z-10 flex flex-col ${isChat ? 'flex-1 h-full min-h-0 overflow-hidden' : ''}`}>
              <Navbar sidebarExpanded={sidebarState === 'full'} toggleSidebar={() => {
                setSidebarState(prev => {
                  if (window.innerWidth < 1024) {
                    return prev === 'full' ? 'hidden' : 'full'
                  }
                  return prev === 'full' ? 'icons' : prev === 'icons' ? 'hidden' : 'full'
                })
              }} />
              {isChat ? (
                <div className="flex-1 min-h-0 w-full overflow-hidden flex flex-col">
                  <div key={location.pathname} className="h-full w-full flex-1 min-h-0 flex flex-col animate-fade-in">
                    <Outlet />
                  </div>
                </div>
              ) : (
                <div className="mx-auto w-full max-w-7xl px-4 pt-8 pb-32 lg:px-8">
                  <div key={location.pathname} className="animate-fade-in">
                    <Outlet />
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
      {!isChat && <MusicPlayer sidebarState={sidebarState} />}
    </div>
  )
}
