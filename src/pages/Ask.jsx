import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import Button from '../components/Button.jsx'
import { GREETING, MAX_LENGTH, STARTER_QUESTIONS, useChat } from '../lib/useChat.js'
import logoForLight from '../assets/logo-red-dark.svg'
import logoForDark from '../assets/logo-red-light.svg'
import './Ask.css'

/*
 * Ask Firehorse — Figma "Ask Firehorse — Welcome" (light 477:1863, dark 477:1937) and
 * "— Conversation" (light 477:1893, dark 477:1967). Focus mode: no site nav or footer
 * (App.jsx leaves them out for routes marked `focus`). The chat itself lives in useChat.
 */

const FROM_KEY = 'firehorse-ask-from'
// The counter shows from here on.
const COUNTER_FROM = MAX_LENGTH - 100

// The input's placeholder cycles through these (each fits a 320px phone), one every 3s.
const PLACEHOLDERS = [
  'Ask about Firehorse…',
  'Can I enter as a team?',
  'What are the categories?',
  'Can I enter old work?',
  'Who owns my work?',
  'Can I edit my entry?',
  'Who judges the entries?',
  'What do winners get?',
  'When are winners named?',
  'Is there an age limit?',
  'Why the Fire Horse?',
]
const PLACEHOLDER_EVERY_MS = 3000
// Matches --motion-base, the fade out before the next one fades in.
const PLACEHOLDER_FADE_MS = 200

/** The page the user came from, if it was a Firehorse page (Link state, else the referrer). */
function arrivedFrom(state) {
  if (typeof state?.from === 'string' && state.from.startsWith('/')) return state.from
  try {
    const referrer = new URL(document.referrer)
    if (referrer.origin === window.location.origin && referrer.pathname !== '/ask') {
      return referrer.pathname + referrer.hash
    }
  } catch {
    // No referrer.
  }
  return null
}

/** Message text with [label](/path) links turned into real links. */
function MessageText({ text }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/)
  return parts.map((part, index) => {
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    if (!link) return <Fragment key={index}>{part}</Fragment>
    const [, label, target] = link
    return target.startsWith('/') ? (
      <Link key={index} className="ask-message__link" to={target}>
        {label}
      </Link>
    ) : (
      <a key={index} className="ask-message__link" href={target} target="_blank" rel="noreferrer">
        {label}
      </a>
    )
  })
}

/** `isNew`: added since the page opened, so it fades in and rises (Ask.css). */
function Message({ role, isNew = false, children }) {
  const isYou = role === 'user'
  return (
    <li
      className={`ask-message ${isYou ? 'ask-message--you' : 'ask-message--firehorse'}`}
      data-new={isNew || undefined}
    >
      <p className="ask-message__from">{isYou ? 'You' : 'Firehorse'}</p>
      {children}
    </li>
  )
}

function Chips({ questions, disabled, onAsk, className }) {
  if (questions.length === 0) return null
  return (
    <ul className={`ask-chips ${className}`} aria-label="Suggested questions">
      {questions.map((question) => (
        <li key={question}>
          <button
            type="button"
            className="ask-chip"
            aria-disabled={disabled || undefined}
            onClick={(event) => !disabled && onAsk(question, event.currentTarget.matches(':focus-visible'))}
          >
            {question}
          </button>
        </li>
      ))}
    </ul>
  )
}

// Icons drawn at the Figma buttons' own size (48 and 44), so the paths are Figma's exactly.
// The close button is 44px now: the viewBox crops 2px off each side, so the X keeps its size.
function CloseIcon() {
  return (
    <svg width="44" height="44" viewBox="2 2 44 44" fill="none" aria-hidden="true" focusable="false">
      <path d="M18 18L30 30M30 18L18 30" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

function SendIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true" focusable="false">
      <path d="M22 28.5V15.5M27 20.5L22 15.5L17 20.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function Ask() {
  const { messages, pending, sendMessage } = useChat()
  const [draft, setDraft] = useState('')
  const [placeholder, setPlaceholder] = useState(0)
  const [placeholderShown, setPlaceholderShown] = useState(true)
  const navigate = useNavigate()
  const location = useLocation()
  const pageRef = useRef(null)
  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const titleRef = useRef(null)
  const firstScroll = useRef(true)

  const started = messages.length > 0
  // What was already there when the page opened stays still; only later messages animate.
  const [startedAtOpen] = useState(started)
  const [idsAtOpen] = useState(() => new Set(messages.map((m) => m.id)))
  const asked = new Set(messages.filter((m) => m.role === 'user').map((m) => m.text))
  const remainingQuestions = STARTER_QUESTIONS.filter((question) => !asked.has(question))
  const canSend = draft.trim().length > 0 && !pending

  // Remember where the user came from (kept for the tab, so a refresh doesn't lose it).
  useEffect(() => {
    const from = arrivedFrom(location.state)
    try {
      if (from) sessionStorage.setItem(FROM_KEY, from)
    } catch {
      // Storage unavailable.
    }
  }, [location.state])

  // X and Esc: back to the Firehorse page the user came from, otherwise to the FAQ.
  function close() {
    let from = null
    try {
      from = sessionStorage.getItem(FROM_KEY)
    } catch {
      // Storage unavailable.
    }
    const earlierAppPage = (window.history.state?.idx ?? 0) > 0
    const sameSiteReferrer = arrivedFrom(null) !== null && window.history.length > 1
    if (earlierAppPage) navigate(-1)
    else if (sameSiteReferrer) window.history.back()
    else navigate(from ?? '/faq')
  }

  // Esc first clears a half-typed question; only with the input empty does it leave the chat.
  const escapeRef = useRef(close)
  useLayoutEffect(() => {
    escapeRef.current = () => (draft.length > 0 ? setDraft('') : close())
  })

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) escapeRef.current()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  // On arrival, keyboard and screen reader users start at the page's title (App leaves focus to
  // focus pages). The heading draws no ring, and the phone keyboard stays closed.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true })
  }, [])

  // Phones: fit the page to the part of the screen the on-screen keyboard leaves, so the
  // input stays above it. Skipped while pinch-zoomed, where the page should zoom as usual.
  useEffect(() => {
    const viewport = window.visualViewport
    const page = pageRef.current
    if (!viewport || !page) return undefined
    function update() {
      if (Math.abs(viewport.scale - 1) > 0.01) {
        page.style.removeProperty('--ask-height')
        page.style.removeProperty('--ask-top')
        return
      }
      page.style.setProperty('--ask-height', `${viewport.height}px`)
      page.style.setProperty('--ask-top', `${viewport.offsetTop}px`)
    }
    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
    }
  }, [])

  // Cycle the placeholder while the input is empty. Reduced motion: it stays on the first one.
  const empty = draft.length === 0
  useEffect(() => {
    if (!empty || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    let fade
    const timer = setInterval(() => {
      setPlaceholderShown(false)
      fade = setTimeout(() => {
        setPlaceholder((index) => (index + 1) % PLACEHOLDERS.length)
        setPlaceholderShown(true)
      }, PLACEHOLDER_FADE_MS)
    }, PLACEHOLDER_EVERY_MS)
    return () => {
      clearInterval(timer)
      clearTimeout(fade)
      setPlaceholderShown(true)
    }
  }, [empty])

  // Keep the newest message in view: at once on load, gently after that.
  useLayoutEffect(() => {
    const list = scrollRef.current
    if (!list || !started) return
    const smooth = !firstScroll.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    firstScroll.current = false
    list.scrollTo({ top: list.scrollHeight, behavior: smooth ? 'smooth' : 'instant' })
  }, [messages.length, pending, started])

  // From a chip, focus moves to the input only for keyboard users (the chip disappears);
  // a tap shouldn't bring up the on-screen keyboard.
  function ask(text, focusInput = true) {
    // No answer came: the question goes back in the input (unless something new was typed
    // meanwhile), so Enter or Send asks it again.
    const restore = (question) => setDraft((current) => (current ? current : question))
    if (sendMessage(text, restore)) {
      setDraft('')
      if (focusInput) inputRef.current?.focus({ preventScroll: true })
    }
  }

  // Touch: a tap anywhere in the pill (not only on the 20px-tall field) puts the cursor in it.
  function onPillClick(event) {
    if (!window.matchMedia('(pointer: coarse)').matches) return
    if (event.target.closest('button, input')) return
    inputRef.current?.focus()
  }

  function onSubmit(event) {
    event.preventDefault()
    if (canSend) ask(draft)
  }

  return (
    <div ref={pageRef} className="ask" data-state={started ? 'conversation' : 'welcome'}>
      <header className="ask-header">
        <Link className="ask-header__logo" to="/" aria-label="Firehorse — home">
          <img className="ask-header__logo-img theme-light-only" src={logoForLight} width="466" height="287" alt="" />
          <img className="ask-header__logo-img theme-dark-only" src={logoForDark} width="466" height="287" alt="" />
        </Link>
        <p className="ask-header__overline" aria-hidden="true">
          Ask Firehorse
        </p>
        <button type="button" className="ask-header__close" aria-label="Close chat" onClick={close}>
          <CloseIcon />
        </button>
      </header>

      <main ref={scrollRef} className="ask-main" id="main">
        <div className="ask-column">
          <h1 ref={titleRef} className={started ? 'visually-hidden' : 'ask-title'} tabIndex={-1}>
            Ask <span className="ask-title__accent">Firehorse.</span>
          </h1>

          {!started && (
            <>
              <p className="ask-intro">
                Questions about dates, categories, rules or judging? Ask away, or start with one of these:
              </p>
              <Chips className="ask-chips--welcome" questions={STARTER_QUESTIONS} disabled={pending} onAsk={ask} />
            </>
          )}

          <ol className="ask-log" role="log" aria-live="polite" aria-label="Conversation">
            {started && (
              <Message role="assistant" isNew={!startedAtOpen}>
                <p className="ask-message__bubble">{GREETING}</p>
              </Message>
            )}
            {messages.map(({ id, role, text }) => (
              <Message key={id} role={role} isNew={!idsAtOpen.has(id)}>
                <p className="ask-message__bubble">
                  <MessageText text={text} />
                </p>
              </Message>
            ))}
            {pending && (
              <Message role="assistant" isNew>
                <p className="ask-message__bubble ask-typing">
                  <span className="visually-hidden">Firehorse is typing…</span>
                  <span className="ask-typing__dot" aria-hidden="true" />
                  <span className="ask-typing__dot" aria-hidden="true" />
                  <span className="ask-typing__dot" aria-hidden="true" />
                </p>
              </Message>
            )}
          </ol>
        </div>
      </main>

      <div className="ask-composer">
        <div className="ask-column">
          {started && (
            <Chips className="ask-chips--composer" questions={remainingQuestions} disabled={pending} onAsk={ask} />
          )}
          <form className="ask-input" onSubmit={onSubmit} onClick={onPillClick}>
            <input
              ref={inputRef}
              className="ask-input__field"
              type="text"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={MAX_LENGTH}
              aria-label="Your question for Firehorse"
              aria-describedby="ask-disclaimer"
              autoComplete="off"
              enterKeyHint="send"
            />
            {/* Drawn over the empty input in place of `placeholder`, so it can fade. Screen readers
                get the input's label instead of every change. */}
            {empty && (
              <span className="ask-input__placeholder" data-hidden={!placeholderShown || undefined} aria-hidden="true">
                {PLACEHOLDERS[placeholder]}
              </span>
            )}
            {draft.length >= COUNTER_FROM && (
              <span className="ask-input__counter" data-full={draft.length >= MAX_LENGTH || undefined}>
                {draft.length}/{MAX_LENGTH}
                <span className="visually-hidden"> characters</span>
              </span>
            )}
            <Button type="submit" color="red" className="ask-input__send" aria-label="Send" disabled={!canSend}>
              <SendIcon />
            </Button>
          </form>
          <p id="ask-disclaimer" className="ask-disclaimer">
            Firehorse only answers questions about the competition. Answers are AI-generated, so check the FAQ for
            anything official. <Link to="/privacy">Privacy</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
