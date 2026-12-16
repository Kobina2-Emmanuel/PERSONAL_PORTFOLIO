import { useEffect, useRef, useState } from 'react'

const CHAT_URL = import.meta.env.VITE_CHAT_URL
const MAX_CHARS = 500
const COOLDOWN_MS = 2000

export default function Chat({ firstName }) {
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [input, setInput] = useState('')
  const [msgs, setMsgs] = useState([
    {
      role: 'assistant',
      content: `Hi! I'm ${firstName}'s AI assistant. Ask me about his projects, skills, goals or how to contact him.`,
    },
  ])
  const endRef = useRef(null)
  const lastSent = useRef(0)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [msgs, open, busy])

  async function send(e) {
    e.preventDefault()
    const text = input.trim().slice(0, MAX_CHARS)
    if (!text || busy) return
    if (Date.now() - lastSent.current < COOLDOWN_MS) return
    lastSent.current = Date.now()

    const next = [...msgs, { role: 'user', content: text }]
    setMsgs(next)
    setInput('')

    if (!CHAT_URL) {
      setMsgs([
        ...next,
        { role: 'assistant', content: 'The AI is not connected yet. Please use the contact section below.' },
      ])
      return
    }

    setBusy(true)
    try {
      const res = await fetch(CHAT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.slice(1).slice(-8) }),
        signal: AbortSignal.timeout(20000),
      })
      if (res.status === 429) throw new Error('busy')
      if (!res.ok) throw new Error('failed')
      const data = await res.json()
      const reply = typeof data.reply === 'string' ? data.reply.slice(0, 1500) : ''
      setMsgs([...next, { role: 'assistant', content: reply || 'Sorry, I had no answer for that.' }])
    } catch (err) {
      setMsgs([
        ...next,
        {
          role: 'assistant',
          content:
            err.message === 'busy'
              ? 'Too many questions at once. Please wait a moment and try again.'
              : 'Sorry, something went wrong. Please try again, or use the contact section.',
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        className="chat-fab"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="chat-panel"
      >
        {open ? 'Close' : 'Ask my AI'}
      </button>

      {open && (
        <section className="chat-panel" id="chat-panel" aria-label="AI assistant">
          <header className="chat-head">
            <strong>{firstName}&apos;s AI</strong>
            <span>Answers about his work</span>
          </header>
          {/* data-lenis-prevent lets this box scroll natively */}
          <div className="chat-body" data-lenis-prevent>
            {msgs.map((m, i) => (
              <p key={i} className={`bubble ${m.role}`}>
                {m.content}
              </p>
            ))}
            {busy && <p className="bubble assistant typing">Thinking…</p>}
            <div ref={endRef} />
          </div>
          <form className="chat-form" onSubmit={send}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_CHARS}
              placeholder="Ask a question…"
              aria-label="Your question"
              autoComplete="off"
            />
            <button type="submit" disabled={busy || !input.trim()}>
              Send
            </button>
          </form>
        </section>
      )}
    </>
  )
}
