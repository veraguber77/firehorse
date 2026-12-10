import { useLayoutEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { duration, ease } from './motion.js'

gsap.registerPlugin(ScrollTrigger, SplitText)

/**
 * The full-colour gradient statement sections ("This year, Firehorse invites designers to
 * respond."). Mark the section `data-statement` and its statement `data-statement-text`, and
 * call useStatements(ref) with an element that contains them. The gradient art is left as
 * it is: only the text moves.
 *
 * Lines rise, once: when the section is a quarter of the way in, the statement's lines rise
 * 24px and fade in, 180ms apart. Only a statement still below the screen when the page opens
 * (measured after App has restored the scroll) is hidden, and only by this script; one reached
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
    mm.add('(prefers-reduced-motion: no-preference)', (context) => {
      const sections = [...root.querySelectorAll('[data-statement]')]

      // Lines rise: decided two frames in, once App has put back a saved scroll position or
      // jumped to a #section. Added to the media context, so it's all cleaned up together.
      const splits = []
      const build = context.add(() => {
        for (const section of sections) {
          const text = section.querySelector('[data-statement-text]')
          if (!text || section.getBoundingClientRect().top <= window.innerHeight) continue
          let revealed = false
          const split = SplitText.create(text, {
            type: 'lines',
            autoSplit: true,
            aria: 'auto',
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
      })
      let frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(build)
      })

      return () => {
        cancelAnimationFrame(frame)
        splits.forEach((split) => split.revert())
      }
    })
    return () => mm.revert()
  }, [rootRef])
}
