import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Intro.css'

/**
 * The fire landing animation (the designer's BurnReveal), on the first page a visitor opens, any route.
 *
 * - Shows once per device: `firehorse-intro-seen` in localStorage is set when the fire is lit, so
 *   leaving before clicking shows it again next time.
 * - Skipped entirely with reduced motion or without WebGL (and if localStorage can't be used).
 * - `?intro` on any address replays it, ignoring and not changing the flag (for testing).
 * - BurnReveal is only downloaded when it will show. Until it arrives, a plain sheet of the same
 *   colour covers the page, so nothing flashes.
 * - While the sheet is up, the page behind (#root) is inert: keyboard and screen readers can't
 *   reach it. The sheet takes focus, so Enter or Space lights it.
 */

const BurnReveal = lazy(() => import('./BurnReveal.jsx'))

const SEEN_KEY = 'firehorse-intro-seen'

/** Whether to show the intro on this page load; `replay` when asked for with ?intro. */
function decide() {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return null
  const replay = new URLSearchParams(window.location.search).has('intro')
  if (!replay) {
    try {
      if (localStorage.getItem(SEEN_KEY)) return null
    } catch {
      return null
    }
  }
  try {
    const gl = document.createElement('canvas').getContext('webgl')
    if (!gl) return null
    gl.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    return null
  }
  return { replay }
}

export default function Intro() {
  const [show] = useState(decide)
  const [open, setOpen] = useState(Boolean(show))
  const [dark] = useState(() => document.documentElement.dataset.theme === 'dark')

  // index.html covers the page in the paper colour until now, so it doesn't flash before the sheet.
  // The sheet (or the page, when the intro doesn't show) is in this same paint, so take it away.
  useLayoutEffect(() => {
    document.documentElement.classList.remove('intro-cover')
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    const page = document.getElementById('root')
    page.inert = true
    return () => {
      page.inert = false
    }
  }, [open])

  // Burned away: screen readers and the keyboard start at the page's content, not <body>.
  // Runs after the inert cleanup above, so #main can take focus.
  const burned = useRef(false)
  useEffect(() => {
    if (open || !burned.current) return
    const main = document.getElementById('main')
    main?.focus({ preventScroll: true })
    // The chat's <main> isn't focusable: there the page starts at its h1.
    if (main && document.activeElement !== main) {
      main.querySelector('h1[tabindex="-1"]')?.focus({ preventScroll: true })
    }
  }, [open])

  if (!open) return null

  function markSeen() {
    if (show.replay) return
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      // Storage unavailable: decide() skips the intro in that case anyway.
    }
  }

  const paper = dark ? 'cinder-600' : 'kindling-600'

  return createPortal(
    <Suspense
      fallback={<div className="intro__waiting" style={{ background: `var(--color-${paper})` }} />}
    >
      <BurnReveal
        paper={paper}
        label="Enter Firehorse"
        onIgnite={markSeen}
        onDone={() => {
          burned.current = true
          setOpen(false)
        }}
      />
    </Suspense>,
    document.body,
  )
}
