import { Navigate, Outlet } from 'react-router-dom'
import musicVideo from '../assets/music.mp4'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthContext'

export const AuthLayout = () => {
  const { isAuthenticated } = useAuth()
  if (isAuthenticated) return <Navigate to="/home" replace />

  return (
    <main className="grid min-h-dvh md:min-h-screen place-items-center px-4 py-6 sm:py-10 bg-[#000000]">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-[#0f0f0f] border border-white/10 shadow-2xl md:grid-cols-[1fr_0.9fr]">
        <section className="relative hidden min-h-[540px] overflow-hidden p-8 md:block">
          <video src={musicVideo} autoPlay loop muted playsInline className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
          <div className="absolute inset-x-6 bottom-6 rounded-2xl bg-black/70 p-6 backdrop-blur-md border border-white/10">
            <Logo to={null} className="mb-4" />
            <h1 className="max-w-sm text-2xl font-bold leading-tight text-white mb-2">Listening is everything.</h1>
            <p className="max-w-md text-xs leading-relaxed text-muted">
              Millions of songs, playlists, and AI intelligence in one refined workspace.
            </p>
          </div>
        </section>
        <section className="p-4 sm:p-8 flex flex-col justify-center">
          <Outlet />
        </section>
      </div>
    </main>
  )
}
