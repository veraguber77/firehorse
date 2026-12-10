import { useLayoutEffect } from 'react'
import { prefersReducedMotion } from './motion.js'

/**
 * Headings, text, cards and art fade up into place, once, just before they scroll on screen
 * (the CSS is in index.css). Mark each one with `data-reveal` and call useReveal(ref) with an
 * element that contains them. `data-reveal-stagger`: items that come on screen together
 * cascade, 60ms apart. `data-reveal-fade`: fades without rising (background art).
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
const STAGGER = 60 // ms between items that come on screen together

export function useReveal(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion() || !('IntersectionObserver' in window)) return

    let below = []
    let observer
    let onScreen

    const done = (event) => {
      const el = event.currentTarget
      if (event.target !== el) return
      el.setAttribute('data-reveal', 'done')
      el.style.removeProperty('transition-delay')
    }

    const start = () => {
      below = [...root.querySelectorAll('[data-reveal]')].filter(
        (el) => el.getBoundingClientRect().top > window.innerHeight,
      )
      if (!below.length) return
      below.forEach((el) => el.setAttribute('data-reveal', 'pending'))
      observer = new IntersectionObserver(
        (entries) => {
          let cascade = 0
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const el = entry.target
            observer.unobserve(el)
            if (entry.boundingClientRect.top < window.innerHeight) {
              el.setAttribute('data-reveal', 'done')
            } else {
              if (el.hasAttribute('data-reveal-stagger')) {
                el.style.transitionDelay = `${cascade * STAGGER}ms`
                cascade += 1
              }
              el.addEventListener('transitionend', done)
              el.addEventListener('transitioncancel', done)
              el.setAttribute('data-reveal', 'in')
            }
          }
        },
        { rootMargin: `0px 0px ${AHEAD}px 0px` },
      )
      below.forEach((el) => observer.observe(el))
      // A staggered item still waiting for its turn when it comes on screen (a fast scroll)
      // shows at once: nothing on screen stays hidden.
      onScreen = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            const el = entry.target
            onScreen.unobserve(el)
            if (el.getAttribute('data-reveal') === 'in' && Number(getComputedStyle(el).opacity) < 0.05) {
              el.setAttribute('data-reveal', 'done')
              el.style.removeProperty('transition-delay')
            }
          }
        },
        { rootMargin: '0px 0px -40px 0px' },
      )
      below.filter((el) => el.hasAttribute('data-reveal-stagger')).forEach((el) => onScreen.observe(el))
    }

    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(start)
    })

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      onScreen?.disconnect()
      below.forEach((el) => {
        el.removeEventListener('transitionend', done)
        el.removeEventListener('transitioncancel', done)
        el.setAttribute('data-reveal', '')
        el.style.removeProperty('transition-delay')
      })
    }
  }, [rootRef])
}
