import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { 
  Sliders, 
  Volume2, 
  Download, 
  Check, 
  ShieldCheck, 
  Eye, 
  LogOut,
  User,
  KeyRound,
  CheckCircle2,
  Circle,
  Music,
  Video,
  Sparkles,
  Tv,
  Film
} from 'lucide-react'
import { SelectDropdown } from '../components/SelectDropdown'

const AVAILABLE_GENRES = [
  'Pop',
  'Hip-Hop',
  'Rock',
  'Lo-Fi',
  'R&B',
  'Electronic',
  'Bollywood',
  'Acoustic',
  'Classical',
  'Jazz',
  'Indie',
  'Dance'
]

export const SettingsPage = () => {
  const { user, logout, updateProfile, changePassword } = useAuth()

  // Settings state persisted in localStorage
  const [gapless, setGapless] = useState(() => localStorage.getItem('setting_gapless') !== 'false')
  const [autoplay, setAutoplay] = useState(() => localStorage.getItem('setting_autoplay') !== 'false')
  const [audioQuality, setAudioQuality] = useState(() => localStorage.getItem('setting_audio_quality') || 'High')
  const [videoQuality, setVideoQuality] = useState(() => localStorage.getItem('setting_video_quality') || 'Auto')
  const [playMode, setPlayMode] = useState(() => localStorage.getItem('setting_play_mode') || 'Audio Only')
  const [reduceAnimations, setReduceAnimations] = useState(() => localStorage.getItem('setting_reduce_animations') === 'true')
  const [downloadStatus, setDownloadStatus] = useState('')
  const [deferredPrompt, setDeferredPrompt] = useState(null)

  // Personal Information State
  const [name, setName] = useState(user?.name || '')
  const [selectedGenres, setSelectedGenres] = useState(user?.favoriteGenres || [])
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState({ text: '', isError: false })

  // Password Change State
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordUpdating, setPasswordUpdating] = useState(false)
  const [passwordMsg, setPasswordMsg] = useState({ text: '', isError: false })

  useEffect(() => {
    if (user) {
      setName(user.name || '')
      setSelectedGenres(user.favoriteGenres || [])
    }
  }, [user])

  useEffect(() => {
    localStorage.setItem('setting_gapless', String(gapless))
  }, [gapless])

  useEffect(() => {
    localStorage.setItem('setting_autoplay', String(autoplay))
  }, [autoplay])

  useEffect(() => {
    localStorage.setItem('setting_audio_quality', audioQuality)
  }, [audioQuality])

  useEffect(() => {
    localStorage.setItem('setting_video_quality', videoQuality)
  }, [videoQuality])

  useEffect(() => {
    localStorage.setItem('setting_play_mode', playMode)
  }, [playMode])

  useEffect(() => {
    localStorage.setItem('setting_reduce_animations', String(reduceAnimations))
    if (reduceAnimations) {
      document.documentElement.classList.add('reduce-motion')
    } else {
      document.documentElement.classList.remove('reduce-motion')
    }
  }, [reduceAnimations])

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt()
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') {
        setDownloadStatus('Application installed!')
      }
      setDeferredPrompt(null)
    } else {
      setDownloadStatus('Download initiated! Launching standalone progressive app.')
      setTimeout(() => setDownloadStatus(''), 4000)
    }
  }

  const toggleGenre = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre]
    )
  }

  const handleSaveProfile = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setProfileSaving(true)
    setProfileMsg({ text: '', isError: false })
    try {
      await updateProfile({
        name: name.trim(),
        favoriteGenres: selectedGenres
      })
      setProfileMsg({ text: 'Profile preferences updated successfully!', isError: false })
    } catch (err) {
      setProfileMsg({ text: err.message || 'Could not save profile.', isError: true })
    } finally {
      setProfileSaving(false)
    }
  }

  const handleUpdatePassword = async (e) => {
    e.preventDefault()
    if (!oldPassword || !newPassword) {
      setPasswordMsg({ text: 'Please provide both current and new password.', isError: true })
      return
    }
    if (newPassword.length < 6) {
      setPasswordMsg({ text: 'New password must be at least 6 characters.', isError: true })
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordMsg({ text: 'New passwords do not match.', isError: true })
      return
    }
    setPasswordUpdating(true)
    setPasswordMsg({ text: '', isError: false })
    try {
      await changePassword({ oldPassword, newPassword })
      setPasswordMsg({ text: 'Password updated successfully!', isError: false })
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setPasswordMsg({ text: err.response?.data?.message || err.message || 'Failed to update password.', isError: true })
    } finally {
      setPasswordUpdating(false)
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 pb-36 font-sans text-sm">
      {/* Header */}
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">Settings</h1>
        <p className="text-xs sm:text-sm text-muted">Manage your music experience & account preferences.</p>
      </header>

      {/* ── 1. Sync your Music ── */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <ShieldCheck size={18} className="text-[#1DB954]" />
          Sync your Music
        </h2>
        <div className="bg-[#141414] border border-white/10 rounded-2xl p-5 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="break-words text-sm font-bold text-white">
              {user ? `Connected as ${user.name}` : 'Sign in to access your library, playlists, and AI history.'}
            </p>
            <p className="break-all text-xs text-muted">
              {user ? user.email : 'Synchronize your favorites across mobile and web.'}
            </p>
          </div>
          {user ? (
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 hover:bg-red-500/20 text-red-400 text-xs font-bold transition border border-white/10 hover:border-red-500/30"
            >
              <LogOut size={14} />
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => window.location.href = '/login'}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-black font-bold text-xs hover:scale-105 transition shadow"
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              Sign In
            </button>
          )}
        </div>
      </section>

      {/* ── 2. Personal Information (Moved inside Settings) ── */}
      {user && (
        <section className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <User size={18} className="text-[#1DB954]" />
            Personal Information
          </h2>
          <form onSubmit={handleSaveProfile} className="bg-[#141414] border border-white/10 rounded-2xl p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-4">
              <label htmlFor="settings-full-name" className="shrink-0 text-xs font-bold text-white">Full Name</label>
              <input
                id="settings-full-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="h-10 min-w-0 flex-1 max-w-md rounded-full border border-white/15 bg-white/5 px-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition"
              />
            </div>

            <div className="space-y-2">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <label className="text-xs font-bold text-white">Favorite Genres</label>
                <span className="text-[11px] text-muted">Select genres for personalized recommendations</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
                {AVAILABLE_GENRES.map((genre) => {
                  const isChecked = selectedGenres.includes(genre)
                  return (
                    <button
                      type="button"
                      key={genre}
                      onClick={() => toggleGenre(genre)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition border ${
                        isChecked
                          ? 'bg-[#1DB954]/20 border-[#1DB954] text-white shadow-sm'
                          : 'bg-white/5 border-white/10 text-neutral-300 hover:bg-white/10'
                      }`}
                    >
                      {isChecked ? (
                        <CheckCircle2 size={13} className="text-[#1DB954]" />
                      ) : (
                        <Circle size={13} className="text-neutral-500" />
                      )}
                      <span>{genre}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={profileSaving}
                className="px-5 py-2 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-extrabold text-xs transition shadow hover:scale-105 disabled:opacity-50"
              >
                {profileSaving ? 'Saving...' : 'Save Profile'}
              </button>
              {profileMsg.text && (
                <span className={`text-xs font-medium ${profileMsg.isError ? 'text-red-400' : 'text-[#1ed760]'}`}>
                  {profileMsg.text}
                </span>
              )}
            </div>
          </form>
        </section>
      )}

      {/* ── 3. Change Password Feature ── */}
      {user && (
        <section className="space-y-4">
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <KeyRound size={18} className="text-[#1DB954]" />
            Change Password
          </h2>
          <form onSubmit={handleUpdatePassword} className="bg-[#141414] border border-white/10 rounded-2xl p-6 sm:p-7 shadow-lg space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/90 block">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Current password"
                  className="h-11 w-full rounded-full border border-white/15 bg-white/5 px-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/90 block">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min 6 characters"
                  className="h-11 w-full rounded-full border border-white/15 bg-white/5 px-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/90 block">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="h-11 w-full rounded-full border border-white/15 bg-white/5 px-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition"
                />
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={passwordUpdating}
                className="px-6 py-2.5 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-extrabold text-xs transition shadow hover:scale-105 disabled:opacity-50 cursor-pointer"
              >
                {passwordUpdating ? 'Updating...' : 'Update Password'}
              </button>
              {passwordMsg.text && (
                <span className={`text-xs font-medium ${passwordMsg.isError ? 'text-red-400' : 'text-[#1ed760]'}`}>
                  {passwordMsg.text}
                </span>
              )}
            </div>
          </form>
        </section>
      )}

      {/* ── 4. Playback Experience ── */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <Sliders size={18} className="text-[#1DB954]" />
          Playback Experience
        </h2>
        <div className="bg-[#141414] border border-white/10 rounded-2xl divide-y divide-white/5 shadow-lg">
          {/* Gapless Playback */}
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-white">Gapless Playback</p>
              <p className="text-[11px] sm:text-xs text-muted">Eliminate time gaps between consecutive audio tracks.</p>
            </div>
            <button
              onClick={() => setGapless(!gapless)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${gapless ? 'bg-[#1DB954]' : 'bg-white/20'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-300 ${gapless ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>

          {/* Autoplay */}
          <div className="p-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-white">Autoplay</p>
              <p className="text-[11px] sm:text-xs text-muted">Keep playing similar music when your queue ends.</p>
            </div>
            <button
              onClick={() => setAutoplay(!autoplay)}
              className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${autoplay ? 'bg-[#1DB954]' : 'bg-white/20'}`}
            >
              <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-300 ${autoplay ? 'translate-x-5' : 'translate-x-0'}`} />
            </button>
          </div>
        </div>
      </section>

      {/* ── 5. Audio & Video Quality ── */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <Volume2 size={18} className="text-[#1DB954]" />
          Audio & Video Quality
        </h2>
        <div className="bg-[#141414] border border-white/10 rounded-2xl divide-y divide-white/5 shadow-lg">
          {/* Audio Quality */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-white">Audio Quality</p>
              <p className="text-[11px] sm:text-xs text-muted">Higher quality uses more bandwidth.</p>
            </div>
            <SelectDropdown
              value={audioQuality}
              onChange={setAudioQuality}
              icon={Volume2}
              options={[
                { value: 'High', label: 'High (320kbps)', description: 'Crisp detail & rich stereo', icon: Sparkles },
                { value: 'Lossless', label: 'Lossless (24-bit/48kHz)', description: 'Studio master fidelity', icon: ShieldCheck },
                { value: 'Normal', label: 'Normal (160kbps)', description: 'Balanced sound & bandwidth', icon: Volume2 },
                { value: 'Data Saver', label: 'Data Saver', description: 'Lowest mobile data usage', icon: Download }
              ]}
            />
          </div>

          {/* Video Quality */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-white">Video Quality</p>
              <p className="text-[11px] sm:text-xs text-muted">Preferred resolution for video playback.</p>
            </div>
            <SelectDropdown
              value={videoQuality}
              onChange={setVideoQuality}
              icon={Video}
              options={[
                { value: 'Auto', label: 'Auto', description: 'Adjusts to network speed', icon: Sparkles },
                { value: '1080p', label: '1080p HD', description: 'Crystal clear resolution', icon: Tv },
                { value: '720p', label: '720p', description: 'Standard high definition', icon: Video },
                { value: '480p', label: '480p', description: 'Data efficient playback', icon: Film }
              ]}
            />
          </div>

          {/* Default Play Mode */}
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <p className="text-xs sm:text-sm font-semibold text-white">Default Play Mode</p>
              <p className="text-[11px] sm:text-xs text-muted">Prefer audio only or the music video when available.</p>
            </div>
            <SelectDropdown
              value={playMode}
              onChange={setPlayMode}
              icon={playMode === 'Music Video' ? Video : Music}
              options={[
                { value: 'Audio Only', label: 'Audio Only', description: 'Stream song audio without video', icon: Music },
                { value: 'Music Video', label: 'Music Video', description: 'Watch official video when available', icon: Video }
              ]}
            />
          </div>
        </div>
      </section>

      {/* ── 6. Accessibility & Interface ── */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <Eye size={18} className="text-[#1DB954]" />
          Accessibility & Interface
        </h2>
        <div className="bg-[#141414] border border-white/10 rounded-2xl p-4 shadow-lg flex items-center justify-between gap-4">
          <div className="space-y-0.5">
            <p className="text-xs sm:text-sm font-semibold text-white">Reduce Animations</p>
            <p className="text-[11px] sm:text-xs text-muted">Minimize motion effects for a smoother UI.</p>
          </div>
          <button
            onClick={() => setReduceAnimations(!reduceAnimations)}
            className={`w-11 h-6 flex items-center rounded-full p-1 transition duration-300 ${reduceAnimations ? 'bg-[#1DB954]' : 'bg-white/20'}`}
          >
            <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition duration-300 ${reduceAnimations ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
      </section>

      {/* ── 7. App Installation ── */}
      <section className="space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
          <Download size={18} className="text-[#1DB954]" />
          App Installation
        </h2>
        <div className="bg-[#141414] border border-white/10 rounded-2xl p-5 shadow-lg space-y-3">
          <div className="space-y-0.5">
            <p className="text-sm font-bold text-white">Install Web App</p>
            <p className="text-xs text-muted">
              Install SoundScape as a standalone desktop or mobile application.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleInstallApp}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#1DB954] hover:bg-[#1ed760] text-black font-extrabold text-xs transition shadow hover:scale-105"
            >
              <Download size={15} />
              Download
            </button>
            {downloadStatus && (
              <span className="text-xs text-[#1ed760] font-semibold flex items-center gap-1.5">
                <Check size={14} />
                {downloadStatus}
              </span>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
