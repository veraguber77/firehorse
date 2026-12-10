import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { gsap } from 'gsap'
import { duration, ease } from '../lib/motion.js'
import { extent } from '../lib/turntable.js'
import './CategoryPicker.css'
import { allCategories, categories, categoryVars, getCategory } from '../categories.js'
import gradient from '../assets/picker/gradient.webp'
import Button from './Button.jsx'
import GradientArt from './GradientArt.jsx'
import TurntableWheel from './TurntableWheel.jsx'

// Same breakpoint as the stacked layout in CategoryPicker.css.
const mobileQuery = window.matchMedia('(max-width: 1023px)')
const coarsePointer = window.matchMedia('(pointer: coarse)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

// The wheel beside the column, in px (see the layout effect in CategoryPicker).
const WHEEL_GAP = 48 // its right side to the rule
const WHEEL_BLEED = 0.08 // share of its width off the left edge
const WHEEL_TOP_MIN = 40 // the closest the top of its disc may come to the nav
// The pointer's base reaches this far past the section's bottom edge, which clips it there:
// ending exactly on the edge leaves a soft, half-covered row of pixels that shows as a line.
const WHEEL_SINK = 1

function watchMobile(onChange) {
  mobileQuery.addEventListener('change', onChange)
  return () => mobileQuery.removeEventListener('change', onChange)
}

/**
 * Categories picker — Figma "Categories / Picker" (262:4412 light, 322:10427 dark).
 * The turntable wheel in the left half, heading and readout anchored to the right, the wheel's
 * middle level with theirs. Below 1024px the wheel sits centred above them.
 * `selected` is a category id, 'all', or null before anything is picked (the readout then
 * shows all five).
 */
export default function CategoryPicker({ selected, onSelect }) {
  const current = getCategory(selected) ?? allCategories
  const isAll = current.id === allCategories.id
  // Cinder buttons (Motion, All) would vanish on the dark page, so they turn cream there.
  const flipsInDark = current.buttonColor === 'cinder'

  const isMobile = useSyncExternalStore(watchMobile, () => mobileQuery.matches)
  const readout = useRef(null)
  const nameRef = useRef(null)
  const taglineRef = useRef(null)
  const shownId = useRef(current.id)
  const pickerRef = useRef(null)
  const headingRef = useRef(null)
  // Where the wheel's pause button goes on desktop: in the column, above the readout.
  const [pauseSlot, setPauseSlot] = useState(null)

  // The wheel's size and place, worked out from the room beside the column: its right side
  // 48px clear of the rule and 8% of its width off the left edge. It sits low, its pointer's
  // base on the section's bottom edge. Only if that would bring the top of its disc closer
  // than 40px to the nav does it get smaller, keeping its right side where it is. Placing it is
  // a transform, so it never shifts the layout.
  useLayoutEffect(() => {
    const picker = pickerRef.current
    const rule = picker.querySelector('.picker__rule')
    const measure = () => {
      if (mobileQuery.matches) {
        ;['--picker-tt-d', '--picker-tt-left', '--picker-tt-cy'].forEach((name) => picker.style.removeProperty(name))
        return
      }
      const right = rule.offsetLeft - WHEEL_GAP
      const height = picker.clientHeight
      const search = (lo, hi, ok) => {
        for (let i = 0; i < 24; i++) {
          const mid = (lo + hi) / 2
          if (ok(mid)) lo = mid
          else hi = mid
        }
        return lo
      }
      // Wide enough to reach the right side with 6.5% of it off the left ...
      let d = search(160, 1600, (size) => 2 * extent(size).halfW - WHEEL_BLEED * size <= right)
      // ... unless its top would then come too close to the nav.
      const fits = (size) => {
        const e = extent(size)
        return WHEEL_TOP_MIN + e.top + e.lowest <= height
      }
      if (!fits(d)) d = search(160, d, fits)
      d = Math.floor(d)
      const e = extent(d)
      const top = height - e.lowest - e.top + WHEEL_SINK
      picker.style.setProperty('--picker-tt-d', `${d}px`)
      picker.style.setProperty('--picker-tt-left', `${right - e.halfW - d / 2}px`)
      picker.style.setProperty('--picker-tt-cy', `${top + e.top}px`)
      // The wheel measured itself before this ran: have it measure again now, in this frame.
      picker.querySelector('.turntable')?.dispatchEvent(new Event('turntable-resize'))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(picker)
    return () => observer.disconnect()
  }, [])

  // A new selection fades its name and tagline in (the colours already fade in CSS). Not on
  // first load, and not with reduced motion.
  useLayoutEffect(() => {
    if (shownId.current === current.id) return
    shownId.current = current.id
    const targets = [nameRef.current, taglineRef.current]
    if (reducedMotion.matches) return
    gsap.fromTo(
      targets,
      { opacity: 0 },
      { opacity: 1, duration: duration('--motion-base'), ease: ease('--ease-out'), overwrite: true, clearProps: 'opacity' },
    )
  }, [current.id])

  function handleSelect(id) {
    onSelect(id)
    // On phones and tablets the readout can be off-screen while the wheel is being tapped.
    if (!isMobile && !coarsePointer.matches) return
    const { top, bottom } = readout.current.getBoundingClientRect()
    if (top < 0 || bottom > window.innerHeight) {
      readout.current.scrollIntoView({
        block: 'nearest',
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      })
    }
  }

  return (
    <section ref={pickerRef} className="picker" style={categoryVars(current)}>
      <div className="picker__gradient" aria-hidden="true">
        <GradientArt src={gradient} inset={[10.49, 8.52, 10.84, 5.68]} />
      </div>

      <TurntableWheel selected={selected} onSelect={handleSelect} pauseSlot={isMobile ? null : pauseSlot} />

      <div ref={headingRef} className="picker__heading">
        <h1 className="picker__title">
          <span className="picker__title-accent">Five</span> ways in.
        </h1>
        <p className="picker__lede">Pick a category to see its brief.</p>
      </div>

      {/* On mobile the rule turns into five segments, in wheel order (see CategoryPicker.css). */}
      <div className="picker__rule" aria-hidden="true">
        {categories.map((category, index) => (
          <span
            key={category.id}
            className="picker__segment"
            data-on={isAll || category.id === current.id}
            style={{
              '--segment-color': category.accent ?? category.color,
              '--segment-delay': isAll ? `${index * 70}ms` : '0ms',
            }}
          />
        ))}
      </div>

      <div ref={setPauseSlot} className="picker__pause-slot" />

      <div ref={readout} className="picker__readout" data-all={isAll} aria-live="polite">
        <h2 ref={nameRef} className="picker__readout-name">
          {current.name}
        </h2>
        <p ref={taglineRef} className="picker__readout-tagline">
          {current.tagline}
        </p>
        <Button
          color={current.buttonColor}
          href={isAll ? '#briefs' : `#brief-${current.id}`}
          className={flipsInDark ? 'picker__readout-button picker__readout-button--flip' : 'picker__readout-button'}
        >
          {isAll ? 'See all five briefs' : `See the ${current.name} brief`}
        </Button>
      </div>
    </section>
  )
}
