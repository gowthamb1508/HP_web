import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { LuBot, LuLoaderCircle, LuMessageCircle, LuSend, LuSparkles, LuX } from 'react-icons/lu'

type ChatRole = 'user' | 'assistant'

type Source = {
  title: string
  section: string
}

type ChatMessage = {
  role: ChatRole
  content: string
  sources?: Source[]
}

const SUGGESTIONS = [
  'How do I mute the game?',
  'What games can I play?',
  'How do I open my quests?',
]

const ArenaAssistant = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Hi! I'm Arena Assistant. Ask me about HandPicks games, settings, or navigating the app.",
    },
  ])
  const messageListRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messageListRef.current?.scrollTo({ top: messageListRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isSending, isOpen])

  const sendMessage = async (event?: FormEvent<HTMLFormElement>, suggestedQuestion?: string) => {
    event?.preventDefault()
    const question = (suggestedQuestion ?? input).trim()
    if (!question || isSending) return

    const history = messages
      .filter(message => message.role === 'user' || message.content !== "Hi! I'm Arena Assistant. Ask me about HandPicks games, settings, or navigating the app.")
      .slice(-8)
      .map(({ role, content }) => ({ role, content }))
    setMessages(current => [...current, { role: 'user', content: question }])
    setInput('')
    setIsSending(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: question, history }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The assistant could not answer right now.')
      setMessages(current => [...current, {
        role: 'assistant',
        content: result.answer,
        sources: Array.isArray(result.sources) ? result.sources : [],
      }])
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Connection failed. Please try again.'
      setMessages(current => [...current, { role: 'assistant', content: message }])
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="fixed bottom-20 right-5 sm:bottom-8 sm:right-8 z-[90] flex flex-col items-end gap-4">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            aria-label="Arena Assistant chat"
            className="flex h-[min(620px,calc(100dvh-130px))] w-[min(390px,calc(100vw-32px))] flex-col overflow-hidden rounded-[1.75rem] border border-cyan-300/20 bg-[#080D18]/95 shadow-[0_24px_100px_rgba(0,0,0,0.65)] backdrop-blur-2xl"
          >
            <header className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-blue-600/20 to-cyan-400/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-300/20 bg-cyan-400/10 text-cyan-300">
                  <LuBot size={21} />
                </div>
                <div>
                  <h2 className="text-sm font-black uppercase tracking-wider text-white">Arena Assistant</h2>
                  <p className="mt-0.5 text-[10px] font-semibold text-cyan-200/60">Answers from the app guide</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close assistant"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              >
                <LuX size={18} />
              </button>
            </header>

            <div ref={messageListRef} className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
              {messages.map((message, index) => (
                <div key={`${message.role}-${index}`} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[88%] rounded-2xl px-4 py-3 ${message.role === 'user' ? 'rounded-br-md bg-blue-600 text-white' : 'rounded-bl-md border border-white/10 bg-white/[0.06] text-slate-200'}`}>
                    <p className="whitespace-pre-wrap text-[13px] leading-relaxed">{message.content}</p>
                    {message.sources && message.sources.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                        {message.sources.map((source, sourceIndex) => (
                          <span key={`${source.title}-${source.section}-${sourceIndex}`} className="rounded-md bg-cyan-300/10 px-2 py-1 text-[9px] font-semibold text-cyan-200/80">
                            {source.section}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {isSending && (
                <div className="flex items-center gap-2 text-xs text-cyan-200/70">
                  <LuLoaderCircle className="animate-spin" size={15} /> Searching the app guide…
                </div>
              )}
              {messages.length === 1 && !isSending && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {SUGGESTIONS.map(question => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => void sendMessage(undefined, question)}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2 text-left text-[10px] font-semibold text-slate-300 transition hover:border-cyan-300/30 hover:text-cyan-100"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={sendMessage} className="border-t border-white/10 bg-black/20 p-3">
              <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.04] p-2 focus-within:border-cyan-300/40">
                <textarea
                  value={input}
                  onChange={event => setInput(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault()
                      void sendMessage()
                    }
                  }}
                  maxLength={2000}
                  rows={1}
                  aria-label="Ask Arena Assistant"
                  placeholder="Ask a question…"
                  className="max-h-24 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-white outline-none placeholder:text-slate-500"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isSending}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400 text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <LuSend size={16} />
                </button>
              </div>
              <p className="px-1 pt-2 text-[9px] leading-relaxed text-slate-500">AI can make mistakes. Don’t share private information.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setIsOpen(open => !open)}
        aria-label={isOpen ? 'Close Arena Assistant' : 'Open Arena Assistant'}
        aria-expanded={isOpen}
        className="group flex h-14 items-center gap-3 rounded-2xl border border-cyan-200/30 bg-gradient-to-br from-blue-600 to-cyan-500 px-4 text-white shadow-[0_10px_40px_rgba(0,160,255,0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_48px_rgba(0,200,255,0.38)]"
      >
        {isOpen ? <LuX size={21} /> : <LuMessageCircle size={21} />}
        <span className="text-[11px] font-black uppercase tracking-widest">{isOpen ? 'Close' : 'Ask AI'}</span>
        {!isOpen && <LuSparkles size={14} className="text-cyan-100 transition group-hover:rotate-12" />}
      </button>
    </div>
  )
}

export default ArenaAssistant
