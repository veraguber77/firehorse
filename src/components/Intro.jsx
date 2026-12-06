import { lazy, Suspense, useLayoutEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import logoForLight from '../assets/logo-red-dark.svg'
import logoForDark from '../assets/logo-red-light.svg'
import './Intro.css'

/**
 * The fire landing animation (Vera's BurnReveal), on the first page a visitor opens, any route.
 *
 * - Shows once per device: `firehorse-intro-seen` in localStorage is set when the fire is lit, so
 *   leaving before clicking shows it again next time.
 * - Skipped entirely with reduced motion or without WebGL (and if localStorage can't be used).
 * - `?intro` on any address replays it, ignoring and not changing the flag (for testing).
 * - BurnReveal is only downloaded when it will show. Until it arrives, a plain sheet with the same
 *   colour, logo and line covers the page, so nothing flashes.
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

  useLayoutEffect(() => {
    if (!open) return
    const page = document.getElementById('root')
    page.inert = true
    return () => {
      page.inert = false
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
  const sheet = (
    <div className="intro__content">
      <img className="intro__logo" src={dark ? logoForDark : logoForLight} width="466" height="287" alt="" />
      <p className="intro__hint">Click anywhere to enter</p>
    </div>
  )

  return createPortal(
    <Suspense
      fallback={
        <div className="intro__waiting" style={{ background: `var(--color-${paper})` }}>
          {sheet}
        </div>
      }
    >
      <BurnReveal paper={paper} label="Firehorse. Click anywhere to enter" onIgnite={markSeen} onDone={() => setOpen(false)}>
        {sheet}
      </BurnReveal>
    </Suspense>,
    document.body,
  )
}
