import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { duration, ease } from './motion.js'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * The full-colour gradient statement sections ("This year, Firehorse invites designers to
 * respond."). Mark the section `data-statement` and its text `data-statement-text` (one or more), and
 * call useStatements(ref) with an element that contains them. The gradient art is left as
 * it is: only the text moves.
 *
 * Lines rise, once: when the section is a quarter of the way in, the statement's lines rise
 * 24px and fade in, 180ms apart. Only a statement still below the screen when the page opens
 * is hidden, and only by this script; one reached
 * by a jump, or already well on screen when its turn comes, simply shows.
 *
 * Reduced motion: the text is simply in place.
 */
const LINE_GAP = 0.18 // s between lines

export function useStatements(rootRef) {
  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const sections = [...root.querySelectorAll('[data-statement]')]

      // Lines rise.
      const splits = []
      for (const section of sections) {
        const texts = section.querySelectorAll('[data-statement-text]')
        if (!texts.length || section.getBoundingClientRect().top <= window.innerHeight) continue
        let revealed = false
        const split = SplitText.create(texts, {
          type: 'lines',
          autoSplit: true,
          aria: 'none', // StatementText hides the visible text and adds a plain copy for screen readers
          onSplit: (self) => {
            if (!revealed) gsap.set(self.lines, { opacity: 0, y: 24 })
          },
        })
        splits.push(split)
        // The lines stay split afterwards (autoSplit re-splits them on resize): putting the text
        // back together lays it out a fraction differently, a small layout shift on screen.
        const show = (animate) => {
          if (revealed) return
          revealed = true
          if (!animate) return gsap.set(split.lines, { opacity: 1, y: 0 })
          const timing = { duration: duration('--motion-reveal'), stagger: LINE_GAP }
          gsap.to(split.lines, { opacity: 1, ease: ease('--ease-standard'), ...timing })
          gsap.to(split.lines, { y: 0, ease: ease('--ease-out'), ...timing })
        }
        ScrollTrigger.create({
          trigger: section,
          start: 'top 75%',
          once: true,
          // Arrived deep in the section in one go (a jump): show at once.
          onEnter: () => show(section.getBoundingClientRect().top > window.innerHeight * 0.4),
        })
      }

      return () => {
        splits.forEach((split) => split.revert())
      }
    })
    return () => mm.revert()
  }, [rootRef])
}
