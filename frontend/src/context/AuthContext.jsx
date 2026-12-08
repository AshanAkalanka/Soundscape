import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('token')))
  const [error, setError] = useState('')

  useEffect(() => {
    const loadProfile = async () => {
      if (!localStorage.getItem('token')) return
      try {
        const profile = await authService.profile()
        setUser(profile)
        localStorage.setItem('user', JSON.stringify(profile))
      } catch {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [])

  const persistSession = (session) => {
    localStorage.setItem('token', session.token)
    localStorage.setItem('user', JSON.stringify(session))
    setUser(session)
  }

  const login = async (credentials) => {
    setLoading(true)
    setError('')
    try {
      const session = await authService.login(credentials)
      persistSession(session)
      return session
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const register = async (payload) => {
    setLoading(true)
    setError('')
    try {
      const session = await authService.register(payload)
      persistSession(session)
      return session
    } catch (err) {
      setError(err.message)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const updateProfile = async (payload) => {
    const updated = await authService.updateProfile(payload)
    persistSession(updated)
    return updated
  }

  const changePassword = async (payload) => {
    return await authService.changePassword(payload)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setUser(null)
  }

  const value = useMemo(
    () => ({ user, loading, error, isAuthenticated: Boolean(user), login, register, logout, updateProfile, changePassword }),
    [user, loading, error],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)

