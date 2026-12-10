import { useLayoutEffect } from 'react'
import { prefersReducedMotion } from './motion.js'

/**
 * Section headings fade up into place, once, just before they scroll on screen (the CSS is
 * in index.css). Mark each one with `data-reveal` and call useReveal(ref) with an element
 * that contains them.
 *
 * Only headings still below the screen when the page opens are hidden, and only by this
 * script, so without JavaScript (or with reduced motion) nothing is ever hidden. A heading
 * that is already on screen when its turn comes (a fast scroll, a jump link) shows at once
 * instead of fading, so nobody waits to read it.
 *
 * It looks two frames after the page opens, once App has put back a saved scroll position or
 * jumped to a #section: only what is still below the screen then is hidden, and it's out of
 * view, so the change can't be seen.
 */

// How far below the screen a heading starts to fade up: about one wheel notch, so it's under
// way by the time it scrolls into view.
const AHEAD = 120

export function useReveal(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion() || !('IntersectionObserver' in window)) return

    let below = []
    let observer

    const done = (event) => {
      if (event.target === event.currentTarget) event.currentTarget.setAttribute('data-reveal', 'done')
    }

    const start = () => {
      below = [...root.querySelectorAll('[data-reveal]')].filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight,
      )
      if (!below.length) return
      below.forEach((el) => el.setAttribute('data-reveal', 'pending'))
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const el = entry.target
            observer.unobserve(el)
            if (entry.boundingClientRect.top < window.innerHeight) {
              el.setAttribute('data-reveal', 'done')
            } else {
              el.addEventListener('transitionend', done)
              el.addEventListener('transitioncancel', done)
              el.setAttribute('data-reveal', 'in')
            }
          }
        },
        { rootMargin: `0px 0px ${AHEAD}px 0px` },
      )
      below.forEach((el) => observer.observe(el))
    }

    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(start)
    })

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      below.forEach((el) => {
        el.removeEventListener('transitionend', done)
        el.removeEventListener('transitioncancel', done)
        el.setAttribute('data-reveal', '')
      })
    }
  }, [rootRef])
}
