import { useCallback, useEffect, useRef, useState } from 'react'
import { ERROR_REPLY, MAX_LENGTH } from './chatConfig.js'

/**
 * Ask Firehorse: everything the chat knows and does, in one place. The page (src/pages/Ask.jsx)
 * only draws it. Answers come from api/chat.js (Claude), which also applies the limits.
 */

export { MAX_LENGTH }

/** Firehorse's opening line, shown above the first question (not sent to the AI). */
export const GREETING =
  "Hi! I'm Firehorse. Ask me anything about the 2026 competition: categories, dates, rules or judging."

export const STARTER_QUESTIONS = [
  'Who can enter?',
  'Is it free to enter?',
  'When do submissions close?',
  'How many categories can I enter?',
  'Is AI allowed?',
  'How is it judged?',
]

// How long to wait for an answer before showing ERROR_REPLY.
const REPLY_TIMEOUT_MS = 30_000

const STORAGE_KEY = 'firehorse-ask-chat'

/**
 * Gets Firehorse's answer to `text`. `history` is the conversation so far, oldest first, as
 * { role: 'user' | 'assistant', text }. Resolves to the reply text, which may hold links as
 * [label](/path) (the page turns them into real links).
 */
async function fetchReply(text, history) {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: text, history }),
    signal: AbortSignal.timeout(REPLY_TIMEOUT_MS),
  })
  // The server answers every case, limits and errors included, with { reply }.
  const data = await response.json()
  if (typeof data?.reply !== 'string' || !data.reply) throw new Error('No reply')
  return data.reply
}

function load() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

let nextId = Date.now()
const message = (role, text) => ({ id: String(nextId++), role, text })

/**
 * The conversation for this browser tab (sessionStorage, so a refresh keeps it).
 *   const { messages, pending, sendMessage } = useChat()
 * - `messages`: [{ id, role: 'user' | 'assistant', text }]
 * - `pending`: true while Firehorse is "typing"
 * - `sendMessage(text, onFailed)`: trims and caps the text; returns false if there was nothing
 *   to send or a reply is still on its way. If no answer comes (an error, a timeout, or the
 *   server's ERROR_REPLY), `onFailed(text)` gets the question back so it can be sent again.
 *   The limit replies (rate, turns) are answers, so they don't call it.
 */
export function useChat() {
  const [messages, setMessages] = useState(load)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)
  const messagesRef = useRef(messages)

  useEffect(() => {
    messagesRef.current = messages
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    } catch {
      // Storage unavailable: the chat still works, it just won't survive a refresh.
    }
  }, [messages])

  const sendMessage = useCallback((raw, onFailed) => {
    const text = String(raw ?? '').trim().slice(0, MAX_LENGTH)
    if (!text || pendingRef.current) return false

    const history = messagesRef.current.map(({ role, text: said }) => ({ role, text: said }))
    setMessages((current) => [...current, message('user', text)])
    pendingRef.current = true
    setPending(true)

    fetchReply(text, history)
      .catch(() => ERROR_REPLY)
      .then((reply) => {
        setMessages((current) => [...current, message('assistant', reply)])
        pendingRef.current = false
        setPending(false)
        if (reply === ERROR_REPLY) onFailed?.(text)
      })
    return true
  }, [])

  return { messages, pending, sendMessage }
}
