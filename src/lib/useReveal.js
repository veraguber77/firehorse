import { useLayoutEffect } from 'react'
import { duration, prefersReducedMotion, token } from './motion.js'

/**
 * Headings, text, cards and art fade up into place, once, as they scroll on screen
 * (the CSS is in index.css). Mark each one with `data-reveal` and call useReveal(ref) with an
 * element that contains them. `data-reveal-stagger`: items that come on screen together
 * cascade, 100ms apart. `data-reveal-fade`: fades without rising (background art).
 *
 * Only headings still below the screen when the page opens are hidden, and only by this
 * script, so without JavaScript (or with reduced motion) nothing is ever hidden. A heading
 * already in the top half of the screen when its turn comes (a jump link) shows at once instead
 * of fading, so nobody waits to read it.
 *
 * It looks two frames after the page opens, once App has put back a saved scroll position or
 * jumped to a #section: only what is still below the screen then is hidden, and it's out of
 * view, so the change can't be seen.
 */

// How far onto the screen, in px, the top of a heading is when it starts to fade up, so the
// fade can be seen. Keep it small: at the end of a page, the last items can't scroll any higher.
const INSIDE = 60
const STAGGER = 100 // ms between items that come on screen together

export function useReveal(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion() || !('IntersectionObserver' in window)) return

    let below = []
    let observer

    const animations = []

    // Fades and rises from the hidden state (index.css) to the element's own. Web animations
    // rather than CSS transitions: Chrome sometimes ends a transition on its first frame while
    // the page scrolls, and the item popped in.
    const play = (el, delay) => {
      const options = { duration: duration('--motion-reveal') * 1000, delay, fill: 'backwards' }
      animations.push(el.animate([{ opacity: 0, offset: 0 }], { ...options, easing: token('--ease-standard') }))
      if (el.hasAttribute('data-reveal-fade')) return
      animations.push(el.animate([{ translate: '0 16px', offset: 0 }], { ...options, easing: token('--ease-out') }))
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
            el.setAttribute('data-reveal', 'done')
            if (entry.boundingClientRect.top < window.innerHeight / 2) continue
            play(el, el.hasAttribute('data-reveal-stagger') ? cascade++ * STAGGER : 0)
          }
        },
        { rootMargin: `0px 0px -${INSIDE}px 0px` },
      )
      below.forEach((el) => observer.observe(el))
    }

    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(start)
    })

    return () => {
      cancelAnimationFrame(frame)
      observer?.disconnect()
      animations.forEach((animation) => animation.cancel())
      below.forEach((el) => el.setAttribute('data-reveal', ''))
    }
  }, [rootRef])
}
