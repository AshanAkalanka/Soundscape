import { createContext, useContext, useMemo, useState } from 'react'
import { aiService } from '../services/aiService'

const AIChatContext = createContext(null)

export const AIChatProvider = ({ children }) => {
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const sendMessage = async (content) => {
    if (!content.trim()) return
    setMessages((items) => [...items, { role: 'user', content }])
    setLoading(true)
    setError('')
    try {
      const data = await aiService.chat(content)
      setMessages((items) => [...items, { role: 'ai', content: data.response, tracks: data.tracks }])
    } catch (err) {
      setError(err.message)
      setMessages((items) => [...items, { role: 'ai', content: err.message }])
    } finally {
      setLoading(false)
    }
  }

  const clearChat = () => {
    setMessages([])
    setError('')
  }

  const value = useMemo(() => ({ messages, loading, error, sendMessage, clearChat }), [messages, loading, error])

  return <AIChatContext.Provider value={value}>{children}</AIChatContext.Provider>
}

export const useAIChat = () => useContext(AIChatContext)

