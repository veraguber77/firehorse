import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'
import { categories } from '../categories.js'

gsap.registerPlugin(CustomEase)

/**
 * The homepage "Enter with a [category]" reel (design study "Ember word reel"): the big word rolls
 * up through the five categories like a slot machine, Poster → Web App → Mobile App →
 * Illustration → Motion/Animation → Poster.
 *
 * - Each word holds 1.6s, then rolls up over 0.4s (a 10s loop). The strip repeats the first word
 *   at the end and snaps back to the start there, so the loop never visibly rewinds.
 * - The window is exactly one line tall and clips the strip, so word length never moves anything.
 * - Each word lands in one of the brand's primary colours (the 600s). Contrast against the page
 *   (Kindling 300 in Light / Cinder 600 in Dark) is in the comments below.
 * - Reduced motion: no animation, Web App shows (as in Figma).
 * - Screen readers get one stable sentence; the lead and the strip are aria-hidden.
 * - The reel pauses while the tab is hidden or the section is off screen.
 */

// Light / Dark contrast (3:1 is the large-text minimum). Cream and Cinder aren't used, so Motion
// (whose colour is Cinder) takes Ember too; it never sits next to Web App in the loop.
const COLORS = {
  poster: 'var(--color-inferno-600)', //       3.08 / 5.89
  'web-app': 'var(--color-ember-600)', //       2.01 / 9.03
  'mobile-app': 'var(--color-blaze-600)', //    2.40 / 7.58
  illustration: 'var(--color-afterglow-600)', // 4.98 / 3.64
  motion: 'var(--color-ember-600)', //          2.01 / 9.03
}

// "Enter with a motion" doesn't read, so the reel names the Motion category in full. It's the
// widest word, so on narrow screens it alone is scaled down to fit (see fit below).
const REEL_NAMES = { motion: 'Motion/Animation' }

const words = [...categories, categories[0]] // the first again, for the seamless loop
const STATIC_INDEX = categories.findIndex((category) => category.id === 'web-app')

const HOLD = 1.6
const ROLL = 0.4
const EASE = CustomEase.create('reel', 'M0,0 C0.7,0 0.3,1 1,1') // cubic-bezier(.7, 0, .3, 1)

/** Where the strip sits to show word `index`, as a yPercent of the strip's own height. */
const at = (index) => (-100 * index) / words.length

export default function CategoryReel() {
  const sectionRef = useRef(null)
  const windowRef = useRef(null)
  const stripRef = useRef(null)

  // Words are shown at the reel's size (CSS). A word that would come within 5% of the edge of its
  // line is scaled down on its own to leave 7% spare: Motion/Animation on narrow screens, or any
  // word in the fallback font or with text-only zoom (which scales fonts but not the line). The
  // line height stays the same, so nothing moves. Re-run on resize and when the fonts change.
  useLayoutEffect(() => {
    const win = windowRef.current
    let live = true
    const fit = () => {
      if (!live) return
      const room = win.clientWidth
      for (const text of stripRef.current.querySelectorAll('.home-reel__text')) {
        text.style.setProperty('--fit', '1')
        const width = text.getBoundingClientRect().width
        if (width > room * 0.95) text.style.setProperty('--fit', String((room * 0.93) / width))
      }
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(win)
    document.fonts?.addEventListener('loadingdone', fit)
    window.brandFonts?.then(fit) // index.html switches to the brand fonts once they've loaded
    return () => {
      live = false
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', fit)
    }
  }, [])

  // Before paint, so with reduced motion the still word shows from the first frame.
  useLayoutEffect(() => {
    const strip = stripRef.current
    const media = gsap.matchMedia()

    media.add(
      { motion: '(prefers-reduced-motion: no-preference)', still: '(prefers-reduced-motion: reduce)' },
      ({ conditions }) => {
        if (conditions.still) {
          gsap.set(strip, { yPercent: at(STATIC_INDEX) })
          return
        }

        const reel = gsap.timeline({ repeat: -1, paused: true })
        reel.set(strip, { yPercent: at(0) })
        for (let index = 1; index < words.length; index++) {
          reel.to(strip, { yPercent: at(index), duration: ROLL, ease: EASE }, `+=${HOLD}`)
        }
        reel.set(strip, { yPercent: at(0) }) // the copy of the first word: snap back unseen

        // Runs only while the tab is visible and the reel is on screen.
        let onScreen = false
        const update = () => (onScreen && !document.hidden ? reel.play() : reel.pause())
        const observer = new IntersectionObserver(([entry]) => {
          onScreen = entry.isIntersecting
          update()
        })
        observer.observe(sectionRef.current)
        document.addEventListener('visibilitychange', update)

        return () => {
          observer.disconnect()
          document.removeEventListener('visibilitychange', update)
        }
      },
    )

    return () => media.revert()
  }, [])

  return (
    <section ref={sectionRef} className="home-reel">
      <p className="visually-hidden">Enter with a poster, web app, mobile app, illustration or motion/animation piece.</p>
      <p className="home-reel__lead" aria-hidden="true" data-reveal data-reveal-stagger>
        Enter with a
      </p>
      <div ref={windowRef} className="home-reel__window" aria-hidden="true" data-reveal data-reveal-stagger>
        <div ref={stripRef} className="home-reel__strip">
          {words.map((category, index) => (
            <span key={index} className="home-reel__word" style={{ color: COLORS[category.id] }}>
              <span className="home-reel__text">{REEL_NAMES[category.id] ?? category.name}</span>
            </span>
          ))}
        </div>
      </div>
      <div className="home-reel__rule" aria-hidden="true" />
    </section>
  )
}
