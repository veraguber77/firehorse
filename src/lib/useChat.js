import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Ask Firehorse: everything the chat knows and does, in one place. The page (src/pages/Ask.jsx)
 * only draws it. Wiring the AI only touches `fetchReply` below.
 */

export const MAX_LENGTH = 500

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

// Replies may hold links as [label](/path); the page turns them into real links.
const PLACEHOLDER_REPLY =
  "I'm still being saddled up! Answers are coming soon. Meanwhile, [the FAQ page](/faq) has the essentials."

// Fixed message from docs/ask-firehorse-assistant.md.
const ERROR_REPLY = 'Firehorse is resting. [The FAQ](/faq) has the essentials.'

const STORAGE_KEY = 'firehorse-ask-chat'

/**
 * Gets Firehorse's answer to `text`. `history` is the conversation so far, oldest first, as
 * { role: 'user' | 'assistant', text }. Resolves to the reply text.
 */
async function fetchReply(text, history) {
  // TODO(ai-assistant): call the real API here with `history` and `text`, and return its reply.
  void text
  void history
  await new Promise((resolve) => setTimeout(resolve, 1000))
  return PLACEHOLDER_REPLY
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
 * - `sendMessage(text)`: trims and caps the text; returns false if there was nothing to send
 *   or a reply is still on its way.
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

  const sendMessage = useCallback((raw) => {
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
      })
    return true
  }, [])

  return { messages, pending, sendMessage }
}
