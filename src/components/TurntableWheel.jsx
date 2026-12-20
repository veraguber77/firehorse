import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import './TurntableWheel.css'
import { allCategories, categories } from '../categories.js'
import { ease } from '../lib/motion.js'
import { DEPTH, extent, project } from '../lib/turntable.js'
import { arcPath, wedgePath } from '../lib/wedgePath.js'

/*
 * Geometry, in SVG user units ("wheel units"): the wheel is 560 across, centred on the SVG
 * origin. On screen the whole wheel is --tt-d wide (TurntableWheel.css), so everything scales
 * together. Angles are wedgePath's: 0 points right, 90 straight down, and they turn clockwise.
 */
const R = 280
const SWEEP = 360 / categories.length // 72
const POINTER = 90 // 6 o'clock
const HUB = 0.2 * R
const LABEL_R = 0.6 // of the radius; the size (8.5% of it) is in TurntableWheel.css
const BAND = 3

const SPIN = 0.7 // s
const IDLE = 360 / 60 // degrees per second: one turn a minute

/*
 * Clockwise from Poster. At angle 0 Poster sits at the pointer; picking category i turns the
 * wheel to -72 * i (plus whole turns).
 */
const segments = categories.map((category, index) => {
  const mid = POINTER + index * SWEEP
  const a0 = mid - SWEEP / 2
  const a1 = mid + SWEEP / 2
  return {
    category,
    index,
    rest: -SWEEP * index,
    wedge: wedgePath(0, 0, HUB, R, a0, a1),
    // The coloured wedge reaches under the hub, so it starts hidden behind it.
    fill: wedgePath(0, 0, HUB - 6, R, a0, a1),
    band: arcPath(0, 0, R - BAND / 2, a0, a1),
    mid,
  }
})

// Its tip touches the front rim.

const canHover = window.matchMedia('(hover: hover) and (pointer: fine)')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

/**
 * Categories "turntable": a full wheel of five wedges, tilted back, that spins the picked
 * category round to the pointer at 6 o'clock. While nothing is picked it turns slowly on its
 * own (with a pause button), until the first hover, focus or pick.
 *
 * `selected` is null (nothing picked yet), a category id or 'all'. The wheel's picture is
 * hidden from screen readers: the categories are real radio buttons (visually hidden, with a
 * focus ring drawn on the wedge), and ALL is the hub.
 */
export default function TurntableWheel({ selected, onSelect, pauseSlot = null }) {
  const isAll = selected === allCategories.id
  const selectedIndex = categories.findIndex((category) => category.id === selected)

  const rootRef = useRef(null)
  const spinRef = useRef(null)
  const radios = useRef([])

  const [hovered, setHovered] = useState(-1)
  const [focused, setFocused] = useState(-1)
  const [focusVisible, setFocusVisible] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  const [reduced] = useState(() => reducedMotion.matches)

  // The wheel's angle, a running number of degrees (clockwise), and what's stopping the idle spin.
  const angle = useRef({ a: selectedIndex === -1 ? 0 : segments[selectedIndex].rest })
  const hold = useRef({ hover: false, focus: false, offScreen: false, hidden: document.hidden })
  const selectedRef = useRef(selected)
  const pausedRef = useRef(userPaused)
  useLayoutEffect(() => {
    selectedRef.current = selected
    pausedRef.current = userPaused
  }, [selected, userPaused])

  const sideRef = useRef(null)
  const labelRefs = useRef([])
  // The labels aren't in the spinning layer: each is moved to its wedge's place, upright, with
  // a transform of its own, so neither they nor the disc are repainted as it turns.
  const apply = () => {
    const a = angle.current.a
    gsap.set(spinRef.current, { rotation: a })
    labelRefs.current.forEach((label, index) => {
      const t = ((segments[index].mid + a) * Math.PI) / 180
      label.style.transform = `translate(${(50 + 50 * LABEL_R * Math.cos(t)).toFixed(3)}cqw, ${(50 + 50 * LABEL_R * Math.sin(t)).toFixed(3)}cqh) translate(-50%, -50%)`
    })
  }

  // Size: the box is as tall as the tilted wheel, its edge and its pointer, with the wheel's
  // centre at --tt-centre from its top. --tt-disc-mid is the middle of the tilted disc (the
  // layout lines that up with the column beside it), --tt-half-w half its width on screen. The
  // platter's edge is drawn flat on the screen: the front half of the rim, and the same line
  // DEPTH px lower.
  useLayoutEffect(() => {
    const root = rootRef.current
    const measure = () => {
      const d = root.offsetWidth
      if (!d) return
      const r = d / 2
      const rim = []
      for (let step = 0; step < 360; step += 2) {
        const t = (step * Math.PI) / 180
        rim.push(project(r * Math.cos(t), r * Math.sin(t)))
      }
      const ys = rim.map(([, y]) => y)
      const xs = rim.map(([x]) => x)
      const top = -Math.min(...ys)
      const bottom = Math.max(...ys)
      const halfW = Math.max(...xs.map(Math.abs))
      // Front arc, from the widest point on the right round to the widest on the left.
      const right = xs.indexOf(Math.max(...xs))
      const left = xs.indexOf(Math.min(...xs))
      const front = rim.slice(right, left + 1)
      const at = ([x, y], dy = 0) => `${(x + d / 2).toFixed(1)} ${(y + top + dy).toFixed(1)}`
      sideRef.current.setAttribute(
        'd',
        `M${front.map((p) => at(p)).join(' L')} L${[...front].reverse().map((p) => at(p, DEPTH)).join(' L')} Z`,
      )
      root.style.setProperty('--tt-centre', `${top}px`)
      root.style.setProperty('--tt-h', `${Math.ceil(top + extent(d).lowest + 4)}px`)
      root.style.setProperty('--tt-disc-mid', `${(top + bottom) / 2}px`)
      root.style.setProperty('--tt-disc-h', `${top + bottom}px`)
      root.style.setProperty('--tt-half-w', `${halfW}px`)
      // The front rim, where the upright pointer's tip sits.
      root.style.setProperty('--tt-front', `${top + bottom}px`)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    // The picker may size the wheel after this first measure (see CategoryPicker.jsx).
    root.addEventListener('turntable-resize', measure)
    return () => {
      observer.disconnect()
      root.removeEventListener('turntable-resize', measure)
    }
  }, [])

  // A pick turns the picked wedge to the pointer the shortest way, either direction, from
  // wherever the wheel is (even mid-spin): never more than 144 degrees between wedges, 180
  // at most from where the idle spin left it. ALL doesn't turn the wheel; it only lights it.
  const shown = useRef(selected)
  useLayoutEffect(() => {
    const from = shown.current
    shown.current = selected
    if (from === selected || selectedIndex === -1) {
      apply()
      return
    }
    const state = angle.current
    let turn = (((segments[selectedIndex].rest - state.a) % 360) + 360) % 360
    if (turn > 180) turn -= 360
    const target = state.a + turn
    if (reduced) {
      gsap.killTweensOf(state)
      state.a = target
      apply()
      return
    }
    gsap.to(state, { a: target, duration: SPIN, ease: ease('--ease-out'), overwrite: true, onUpdate: apply })
    // selectedIndex follows from selected.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected])

  // Idle spin, while nothing is picked.
  useEffect(() => {
    if (reduced) return
    const tick = (time, deltaTime) => {
      const { hover, focus, offScreen, hidden } = hold.current
      if (selectedRef.current !== null || pausedRef.current || hover || focus || offScreen || hidden) return
      angle.current.a += (IDLE * Math.min(deltaTime, 100)) / 1000
      apply()
    }
    gsap.ticker.add(tick)
    const observer = new IntersectionObserver(([entry]) => {
      hold.current.offScreen = !entry.isIntersecting
    })
    observer.observe(rootRef.current)
    const onVisibility = () => {
      hold.current.hidden = document.hidden
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      gsap.ticker.remove(tick)
      observer.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [reduced])

  const tabStop = selectedIndex === -1 ? 0 : selectedIndex

  function handleKeyDown(event, index) {
    const count = categories.length
    let next = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % count
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + count) % count
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = count - 1
    if (next !== null) {
      event.preventDefault()
      // The radio pattern: moving is choosing, so the new one reads as checked and keeps the Tab stop.
      radios.current[next]?.focus()
      onSelect(categories[next].id)
    }
  }

  const onFocusIn = () => {
    hold.current.focus = true
  }
  const onFocusOut = () => {
    hold.current.focus = false
  }

  return (
    <div ref={rootRef} className="turntable" data-all={isAll}>
      {/* The platter's shadow and solid edge, flat on the screen, beneath the tilted wheel */}
      <div className="turntable__shadow" aria-hidden="true" />
      <svg className="turntable__side" aria-hidden="true">
        <path ref={sideRef} />
      </svg>

      <div
        className="turntable__plane"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') hold.current.hover = true
        }}
        onPointerLeave={() => {
          hold.current.hover = false
        }}
      >
        <div ref={spinRef} className="turntable__spin">
          <svg className="turntable__svg" viewBox={`${-R} ${-R} ${2 * R} ${2 * R}`} aria-hidden="true">
            <circle className="turntable__face" r={R} />

            {/* Off wedges, which a mouse or a tap can pick */}
            {segments.map(({ category, index, wedge }) => (
              <path
                key={category.id}
                className="turntable__base"
                data-selected={category.id === selected}
                d={wedge}
                onClick={() => onSelect(category.id)}
                onPointerEnter={(event) => {
                  if (event.pointerType !== 'touch' && canHover.matches) setHovered(index)
                }}
                onPointerLeave={() => setHovered((current) => (current === index ? -1 : current))}
              />
            ))}

            {/* Coloured wedges, extruding from under the hub */}
            {segments.map(({ category, index, fill }) => {
              const on = isAll || category.id === selected
              const preview = !on && (hovered === index || (focused === index && focusVisible))
              return (
                <g
                  key={category.id}
                  className="turntable__fill"
                  data-category={category.id}
                  data-on={on}
                  data-preview={preview}
                  style={{
                    '--wedge-color': category.color,
                    '--wedge-delay': isAll ? `${index * 70}ms` : '0ms',
                  }}
                >
                  <path d={fill} />
                  {category.id === 'motion' && <path className="turntable__fill-edge" d={fill} />}
                </g>
              )
            })}

            <g className="turntable__band">
              {segments.map(({ category, band }) => (
                <path
                  key={category.id}
                  d={band}
                  data-category={category.id}
                  data-selected={category.id === selected}
                  style={{ '--band-color': category.color }}
                />
              ))}
            </g>

            {focused !== -1 && focusVisible && <path className="turntable__focus" d={segments[focused].wedge} />}

          </svg>
        </div>

        <div className="turntable__labels" aria-hidden="true">
          {segments.map(({ category, index }) => {
            const on = isAll || category.id === selected
            const preview = !on && (hovered === index || (focused === index && focusVisible))
            return (
              <span
                key={category.id}
                ref={(node) => {
                  labelRefs.current[index] = node
                }}
                className="turntable__label"
                data-ink={category.ink}
                data-on={on}
                data-preview={preview}
                style={{ '--wedge-delay': isAll ? `${index * 70}ms` : '0ms' }}
              >
                {category.name}
              </span>
            )
          })}
        </div>

        {/* Flat on the platter at its centre, like a printed label; it doesn't spin */}
        <button
          type="button"
          className="turntable__hub"
          aria-pressed={isAll}
          aria-label="All categories"
          onClick={() => onSelect(allCategories.id)}
          onFocus={onFocusIn}
          onBlur={onFocusOut}
        >
          <span aria-hidden="true">All</span>
        </button>
      </div>

      {/* Upright, facing the viewer: its tip just over the front rim, hanging over the edge. It
          takes the picked category's colour (see the CSS). */}
      <svg className="turntable__pointer-mark" viewBox="0 0 48 44" aria-hidden="true">
        <path
          className="turntable__pointer"
          d="M24 0 L48 44 L0 44 Z"
          data-category={selectedIndex === -1 ? undefined : categories[selectedIndex].id}
          style={selectedIndex === -1 ? undefined : { '--pointer-color': categories[selectedIndex].color }}
        />
      </svg>

      <div className="turntable__radios" role="radiogroup" aria-label="Categories" onFocus={onFocusIn} onBlur={onFocusOut}>
        {segments.map(({ category, index }) => (
          <button
            key={category.id}
            ref={(node) => {
              radios.current[index] = node
            }}
            type="button"
            role="radio"
            className="turntable__radio"
            aria-checked={category.id === selected}
            tabIndex={index === tabStop ? 0 : -1}
            onClick={() => onSelect(category.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            onFocus={(event) => {
              setFocused(index)
              setFocusVisible(event.currentTarget.matches(':focus-visible'))
            }}
            onBlur={() => setFocused((current) => (current === index ? -1 : current))}
          >
            {category.name}
          </button>
        ))}
      </div>

      {/* It moves on its own for more than five seconds, so it can be stopped (WCAG 2.2.2). On
          desktop the picker gives it a place in its column (pauseSlot). */}
      {renderPause(
        !reduced && selected === null && (
          <button
            type="button"
            className="turntable__pause"
            aria-label={userPaused ? 'Play wheel' : 'Pause wheel'}
            onClick={() => setUserPaused((paused) => !paused)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              {userPaused ? <path d="M6 3.5 L16.5 10 L6 16.5 Z" /> : <path d="M5 3.5h3.5v13H5zM11.5 3.5H15v13h-3.5z" />}
            </svg>
          </button>
        ),
        pauseSlot,
      )}
    </div>
  )
}

function renderPause(button, slot) {
  return slot ? createPortal(button, slot) : button
}
