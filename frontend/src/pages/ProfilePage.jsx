import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useFavorites } from '../context/FavoritesContext'
import { useMusicPlayer } from '../context/MusicPlayerContext'
import { usePlaylists } from '../context/PlaylistsContext'
import { Camera, Trash2, User } from 'lucide-react'

export const ProfilePage = () => {
  const { user, updateProfile } = useAuth()
  const { favorites } = useFavorites()
  const { playlists } = usePlaylists()
  const { history } = useMusicPlayer()
  const [status, setStatus] = useState('')
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef(null)

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setStatus('Image must be less than 5 MB')
      return
    }

    setUploading(true)
    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        await updateProfile({ profileImage: event.target.result })
        setStatus('Profile photo updated')
      } catch {
        setStatus('Failed to update photo')
      } finally {
        setUploading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const removePhoto = async () => {
    try {
      setUploading(true)
      await updateProfile({ profileImage: '' })
      setStatus('Profile photo removed')
    } catch {
      setStatus('Failed to remove photo')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-16">
      <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/*" />
      {/* Header */}
      <header className="space-y-1 pt-2">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-muted">Your SoundScape Account</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Your details</h1>
        <p className="text-xs sm:text-sm text-muted">Review your account information and manage your profile settings.</p>
        {status && <p className="text-sm font-semibold text-accent">{status}</p>}
      </header>

      {/* Avatar Section */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-6">
        <div className="flex min-w-0 flex-col items-start gap-4 min-[400px]:flex-row min-[400px]:items-center sm:gap-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-[#282828] border border-white/10 flex items-center justify-center overflow-hidden shadow-xl">
              {user?.profileImage ? (
                <img src={user.profileImage} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl font-bold text-white uppercase">{user?.name?.charAt(0) || 'U'}</span>
              )}
              {uploading && <div className="absolute inset-0 bg-black/60 flex items-center justify-center"><div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /></div>}
            </div>
            <button 
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="absolute bottom-0 right-0 grid h-8 w-8 place-items-center rounded-full bg-[#181818] border border-white/20 text-white hover:scale-105 transition shadow-lg z-10"
            >
              <Camera size={14} />
            </button>
          </div>
          <div className="min-w-0 space-y-1">
            <p className="break-words text-lg font-bold text-white">{user?.name || 'Listener'}</p>
            <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-sm font-medium">
              <button onClick={() => fileInputRef.current?.click()} disabled={uploading} className="text-white hover:underline transition">Edit account photo</button>
              {user?.profileImage && (
                <button onClick={removePhoto} disabled={uploading} className="text-red-400 hover:text-red-300 flex items-center gap-1 transition">
                  <Trash2 size={14} /> Remove
                </button>
              )}
            </div>
            <p className="text-xs text-muted pt-1">JPG, PNG or WebP - maximum 5 MB</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 rounded-full border border-white/10 px-4 py-2 text-sm font-semibold bg-[#181818]">
          <User size={16} /> Listener
        </div>
      </section>

      {/* Personal Information */}
      <section className="space-y-6 pt-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white">Personal information</h2>
          <p className="text-xs sm:text-sm text-muted mt-1">The information connected to your SoundScape account.</p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 sm:p-8 shadow-xl">
          <div className="grid gap-8 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm text-muted">Full name</p>
              <p className="break-words text-base font-bold text-white">{user?.name || 'Listener'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted">Email address</p>
              <p className="break-all text-base font-bold text-white">{user?.email || 'listener@example.com'}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted">Account type</p>
              <p className="text-base font-bold text-white">Listener</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted">Account status</p>
              <p className="text-base font-bold text-white flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-accent"></span> Active
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Account Access (similar layout structure) */}
      <section className="space-y-6 pt-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Account statistics</h2>
          <p className="text-sm text-muted mt-1">Useful insights connected to your account.</p>
        </div>
        <div className="rounded-3xl border border-white/10 bg-[#121212] p-5 sm:p-8 shadow-xl">
          <div className="grid gap-8 sm:grid-cols-3">
            <div className="space-y-1">
              <p className="text-sm text-muted">Favorites</p>
              <p className="text-3xl font-bold text-white">{favorites.length}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted">Playlists</p>
              <p className="text-3xl font-bold text-white">{playlists.length}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted">Recently played</p>
              <p className="text-3xl font-bold text-white">{history.length}</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

