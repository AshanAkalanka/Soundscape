import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Logo'
import { useAuth } from '../context/AuthContext'
import { User, Mail, Lock } from 'lucide-react'

export const RegisterPage = () => {
  const navigate = useNavigate()
  const { register, loading, error } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '' })

  const submit = async (event) => {
    event.preventDefault()
    await register(form)
    navigate('/home')
  }

  return (
    <div className="w-full max-w-sm mx-auto p-6 sm:p-8 bg-[#141414]/90 border border-white/10 rounded-3xl shadow-2xl backdrop-blur-xl">
      <div className="mb-6 flex justify-center">
        <Logo to={null} size="md" />
      </div>
      <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight text-center mb-1">
        Create your account
      </h1>
      <p className="text-xs text-muted text-center mb-6">
        Save favorites, playlists, and AI intelligence.
      </p>
      <form onSubmit={submit} className="space-y-3.5">
        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300">Name</label>
          <div className="relative">
            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              required
              placeholder="Your name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="h-10 w-full rounded-full border border-white/15 bg-white/5 pl-10 pr-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition hover:border-white/30"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300">Email address</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="email"
              required
              placeholder="name@example.com"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="h-10 w-full rounded-full border border-white/15 bg-white/5 pl-10 pr-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition hover:border-white/30"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-bold text-neutral-300">Password</label>
          <div className="relative">
            <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input
              type="password"
              required
              minLength="6"
              placeholder="Min 6 characters"
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              className="h-10 w-full rounded-full border border-white/15 bg-white/5 pl-10 pr-4 text-xs sm:text-sm text-white outline-none focus:border-[#1DB954] transition hover:border-white/30"
            />
          </div>
        </div>

        {error ? <p className="text-xs text-red-400 font-semibold">{error}</p> : null}

        <div className="pt-2">
          <button
            type="submit"
            disabled={loading}
            className="h-10 w-full rounded-full bg-[#1DB954] hover:bg-[#1ed760] font-bold text-black text-xs sm:text-sm transition hover:scale-105 shadow-md disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Register'}
          </button>
        </div>
      </form>
      <div className="mt-6 pt-5 border-t border-white/10 text-center">
        <p className="text-xs text-muted mb-3">Already registered?</p>
        <Link
          to="/login"
          className="inline-flex h-10 items-center justify-center rounded-full border border-white/20 px-6 font-bold text-white text-xs hover:border-white hover:scale-105 transition w-full"
        >
          Login
        </Link>
      </div>
    </div>
  )
}
