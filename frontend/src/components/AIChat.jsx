import { useState, useRef, useEffect } from 'react'
import { useAIChat } from '../context/AIChatContext'
import { Send, Plus, CloudRain, Music, Sun, Wind, Sparkles, RotateCcw } from 'lucide-react'
import { RecommendationCards } from './RecommendationCards'

const SUGGESTIONS = [
  { 
    icon: CloudRain, 
    color: 'text-sky-400', 
    bg: 'bg-sky-500/15', 
    text: 'What are the best songs for a cozy rainy day?' 
  },
  { 
    icon: Music, 
    color: 'text-purple-400', 
    bg: 'bg-purple-500/15', 
    text: 'Recommend an upbeat playlist for morning commute?' 
  },
  { 
    icon: Sun, 
    color: 'text-amber-400', 
    bg: 'bg-amber-500/15', 
    text: 'What should I listen to if I go out tonight?' 
  },
  { 
    icon: Wind, 
    color: 'text-emerald-400', 
    bg: 'bg-emerald-500/15', 
    text: 'Find chill acoustic tracks for an evening walk?' 
  },
]

// Formatter component replicating ChatGPT / Gemini borderless conversational layout (2nd example)
const FormattedMessage = ({ content }) => {
  if (!content) return null

  const lines = content.split('\n')
  return (
    <div className="space-y-2.5 text-[15px] sm:text-base text-neutral-100 leading-relaxed font-normal">
      {lines.map((line, lineIdx) => {
        const trimmed = line.trim()
        if (!trimmed) {
          return <div key={lineIdx} className="h-2" />
        }

        // Check if line is a bullet item
        const isBullet = trimmed.startsWith('- ') || trimmed.startsWith('* ') || trimmed.startsWith('• ')
        const isNumbered = /^\d+\.\s/.test(trimmed)
        const textContent = isBullet 
          ? trimmed.replace(/^[-*•]\s*/, '') 
          : isNumbered 
            ? trimmed.replace(/^\d+\.\s*/, '') 
            : trimmed

        // Parse inline bold and code chips
        const parts = textContent.split(/(\*\*.*?\*\*|`.*?`)/g)
        const rendered = parts.map((part, pIdx) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <strong key={pIdx} className="font-bold text-white">
                {part.slice(2, -2)}
              </strong>
            )
          }
          if (part.startsWith('`') && part.endsWith('`')) {
            return (
              <code 
                key={pIdx} 
                className="px-2 py-0.5 mx-1 rounded-md bg-[#22272e] text-neutral-200 text-xs sm:text-sm font-mono border border-white/10"
              >
                {part.slice(1, -1)}
              </code>
            )
          }
          return part
        })

        if (isBullet) {
          return (
            <div key={lineIdx} className="flex items-start gap-3 pl-2 sm:pl-3 my-1">
              <span className="text-neutral-400 mt-1.5 text-xs select-none">•</span>
              <span className="flex-1">{rendered}</span>
            </div>
          )
        }

        if (isNumbered) {
          const numMatch = trimmed.match(/^(\d+)\.\s/)
          return (
            <div key={lineIdx} className="flex items-start gap-2.5 pl-2 sm:pl-3 my-1">
              <span className="text-neutral-400 text-sm font-mono select-none">{numMatch ? numMatch[1] : '1'}.</span>
              <span className="flex-1">{rendered}</span>
            </div>
          )
        }

        return <p key={lineIdx}>{rendered}</p>
      })}
    </div>
  )
}

export const AIChat = () => {
  const { messages, loading, sendMessage, clearChat } = useAIChat()
  const [input, setInput] = useState('')
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const submit = (event) => {
    event?.preventDefault()
    if (!input.trim() || loading) return
    sendMessage(input.trim())
    setInput('')
  }

  const handleSuggestionClick = (text) => {
    if (loading) return
    sendMessage(text)
  }

  const renderChatInputBar = (maxWidth = 'max-w-xl sm:max-w-2xl') => (
    <div className={`w-full ${maxWidth} mx-auto px-2`}>
      <form 
        onSubmit={submit} 
        className="relative flex items-center w-full rounded-full border border-sky-400/30 bg-[#141b22]/90 backdrop-blur-xl shadow-[0_8px_30px_rgba(0,0,0,0.5)] p-1 focus-within:border-sky-400 focus-within:ring-2 focus-within:ring-sky-500/20 transition-all duration-200"
      >
        <button 
          type="button" 
          onClick={clearChat}
          title="New Chat"
          className="grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition ml-0.5 shrink-0 cursor-pointer"
        >
          <Plus size={16} />
        </button>

        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask SoundScape AI a question..."
          autoComplete="off"
          spellCheck="false"
          className="h-8 sm:h-9 w-full min-w-0 bg-transparent border-none px-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 outline-none font-normal"
        />

        <button 
          type="submit" 
          disabled={!input.trim() || loading}
          title="Send"
          className="grid h-7 w-7 sm:h-8 sm:w-8 place-items-center rounded-full bg-[#5b95e0] hover:bg-[#4784d4] text-white shadow transition hover:scale-105 active:scale-95 disabled:opacity-30 disabled:hover:scale-100 disabled:cursor-not-allowed shrink-0 cursor-pointer mr-0.5"
        >
          <Send size={13} className="-ml-0.5 mt-0.5" />
        </button>
      </form>

      <p className="text-center text-[10px] sm:text-[11px] text-neutral-500 mt-2 font-medium select-none">
        Powered by Google Gemini • Do not share sensitive information • Verify critical guidance.
      </p>
    </div>
  )

  return (
    <section className={`flex flex-1 h-full min-h-0 flex-col bg-transparent mx-auto px-4 ${
      messages.length === 0 ? 'max-w-3xl justify-center' : 'w-full max-w-5xl sm:px-8'
    }`}>
      {messages.length === 0 ? (
        <div className="flex-1 min-h-0 flex flex-col justify-start lg:justify-center w-full overflow-y-auto scroll-hide py-6 pb-20">
          <div className="w-full">
            {/* Header matching reference */}
            <div className="mb-7 text-left">
              <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#3b82f6] mb-2 select-none">
                SoundScape AI
              </p>
              <h1 className="text-3xl sm:text-4xl md:text-[44px] font-bold text-white tracking-tight leading-tight mb-3">
                How can I help you today?
              </h1>
              <p className="text-sm sm:text-base text-neutral-400 font-normal max-w-xl">
                Ask anything about music, mood playlists, artists, or discovery.
              </p>
            </div>

            {/* Suggested Prompts List matching reference */}
            <div className="space-y-1.5 mb-10">
              {SUGGESTIONS.map((item, idx) => {
                const Icon = item.icon
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSuggestionClick(item.text)}
                    className="w-full flex items-center gap-3.5 px-3 py-2.5 -mx-3 rounded-2xl hover:bg-white/[0.06] transition-all duration-200 text-left group cursor-pointer"
                  >
                    <div className={`h-10 w-10 shrink-0 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${item.bg} ${item.color}`}>
                      <Icon size={19} strokeWidth={2.2} />
                    </div>
                    <span className="text-sm sm:text-[15px] font-medium text-neutral-200 group-hover:text-[#3b82f6] transition-colors leading-snug">
                      {item.text}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Floating Pill Input with reduced compact size */}
          {renderChatInputBar('max-w-xl sm:max-w-2xl')}
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col h-full overflow-hidden">
          {/* Active Chat Header */}
          <div className="flex items-center justify-between pb-3 pt-1 border-b border-white/5 shrink-0">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-sky-500/15 flex items-center justify-center text-sky-400">
                <Sparkles size={14} />
              </div>
              <span className="text-sm font-bold text-white tracking-tight">SoundScape AI</span>
            </div>
            <button
              type="button"
              onClick={clearChat}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-neutral-300 hover:text-white bg-white/5 hover:bg-white/10 transition border border-white/10 cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>New Chat</span>
            </button>
          </div>

          {/* Messages Stream - Replicating 2nd example */}
          <div className="flex-1 min-h-0 overflow-y-auto py-6 px-1 scroll-hide space-y-8">
            {messages.map((message, index) => {
              if (message.role === 'user') {
                return (
                  <div key={`${message.role}-${index}`} className="flex justify-end animate-fade-in">
                    {/* User message: Blue pill matching 2nd example */}
                    <div className="rounded-full bg-[#1e40af] text-white px-5 sm:px-6 py-2.5 text-sm sm:text-[15px] font-normal shadow-md inline-block max-w-[85%] sm:max-w-[75%] break-words">
                      {message.content}
                    </div>
                  </div>
                )
              }

              // AI message: Borderless direct text matching 2nd example
              return (
                <div key={`${message.role}-${index}`} className="flex justify-start animate-fade-in w-full">
                  <div className="w-full">
                    {/* Status subtitle like "Worked for 10m 46s" / SoundScape Concierge */}
                    <div className="text-xs font-normal text-neutral-400 mb-2.5 flex items-center gap-1.5 select-none">
                      <Sparkles size={12} className="text-sky-400" />
                      <span>SoundScape Concierge</span>
                    </div>

                    {/* Borderless clean text with bullets, bold, and code formatting */}
                    <FormattedMessage content={message.content} />

                    {/* Recommendations below text */}
                    {message.tracks && message.tracks.length > 0 && (
                      <div className="mt-6 pt-2">
                        <RecommendationCards items={message.tracks} compact />
                      </div>
                    )}
                  </div>
                </div>
              )
            })}

            {loading && (
              <div className="flex justify-start animate-fade-in">
                <div className="w-full">
                  <div className="text-xs font-normal text-neutral-400 mb-2 flex items-center gap-1.5 select-none">
                    <Sparkles size={12} className="text-sky-400 animate-spin" />
                    <span>Thinking...</span>
                  </div>
                  <div className="flex gap-1.5 items-center py-2">
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} className="h-4" />
          </div>

          {/* Bottom Docked Input */}
          <div className="pt-2 pb-4 sm:pb-6 shrink-0">
            {renderChatInputBar('max-w-xl sm:max-w-2xl')}
          </div>
        </div>
      )}
    </section>
  )
}
