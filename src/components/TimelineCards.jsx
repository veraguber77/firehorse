import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import ArrowIcon from './ArrowIcon.jsx'
import Button from './Button.jsx'
import { getCurrentStage, stages } from '../timeline.js'
import { prefersReducedMotion } from '../lib/motion.js'
import './TimelineCards.css'

const LAST = stages.length - 1

/**
 * The homepage timeline on phones: one card per stage, swiped sideways (native scrolling with
 * scroll snap), with arrows below that move one card. It opens on today's stage (Pacific time).
 */
export default function TimelineCards() {
  const [today] = useState(() => stages.indexOf(getCurrentStage()))
  const [selected, setSelected] = useState(today)
  const listRef = useRef(null)
  const target = useRef(null) // the card an arrow is scrolling to, until the scroll settles
  const settle = useRef(null)

  // How far the list scrolls to line up a card: its distance from the first one.
  const leftOf = (index) => {
    const cards = listRef.current.children
    return cards[index].offsetLeft - cards[0].offsetLeft
  }

  useLayoutEffect(() => {
    listRef.current.scrollTo({ left: leftOf(today), behavior: 'instant' })
  }, [today])

  useEffect(() => () => clearTimeout(settle.current), [])

  const onScroll = () => {
    clearTimeout(settle.current)
    settle.current = setTimeout(() => {
      target.current = null
      follow()
    }, 150)
    if (target.current === null) follow()
  }

  // The card nearest its resting place is the current one.
  const follow = () => {
    const list = listRef.current
    if (!list) return
    const distances = stages.map((_, index) => Math.abs(leftOf(index) - list.scrollLeft))
    setSelected(distances.indexOf(Math.min(...distances)))
  }

  // Quick taps count from the card already being scrolled to.
  const go = (step) => {
    const from = target.current ?? selected
    const next = Math.min(LAST, Math.max(0, from + step))
    if (next === from) return
    target.current = next
    setSelected(next)
    listRef.current.scrollTo({ left: leftOf(next), behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
  }

  // A finger on the cards takes over from an arrow's scroll.
  const release = () => {
    target.current = null
  }

  const step = `Step ${selected + 1} of ${stages.length}`

  return (
    <section className="timeline-cards" aria-label="Timeline">
      <p className="timeline-cards__overline" aria-hidden="true">
        TIMELINE — {step.toUpperCase()}
      </p>

      <ol ref={listRef} className="timeline-cards__list" onScroll={onScroll} onTouchStart={release}>
        {stages.map((stage, index) => (
          <li
            key={stage.id}
            className="timeline-cards__card"
            data-ink={stage.ink}
            style={{ '--stage-color': stage.color }}
          >
            <p className="timeline-cards__number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </p>
            <p className="timeline-cards__date">
              {stage.listDate}
              {index === today && <span className="timeline-cards__now">Now</span>}
            </p>
            <h2 className="timeline-cards__title">{stage.name}</h2>
            <p className="timeline-cards__body">{stage.body}</p>
          </li>
        ))}
      </ol>

      {/* aria-disabled, not disabled, so the arrow keeps keyboard focus at either end. */}
      <div className="timeline-cards__controls">
        <button
          type="button"
          className="timeline-cards__arrow"
          aria-label="Previous stage"
          aria-disabled={selected === 0}
          onClick={() => go(-1)}
        >
          <ArrowIcon direction="left" />
        </button>
        <div className="timeline-cards__bars" aria-hidden="true">
          {stages.map((stage, index) => (
            <span
              key={stage.id}
              className="timeline-cards__bar"
              data-active={index === selected}
              style={{ '--stage-color': stage.color }}
            />
          ))}
        </div>
        <button
          type="button"
          className="timeline-cards__arrow"
          aria-label="Next stage"
          aria-disabled={selected === LAST}
          onClick={() => go(1)}
        >
          <ArrowIcon />
        </button>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {`${step}: ${stages[selected].name}`}
      </p>

      <Button color={stages[selected].buttonColor} className="timeline-cards__button" to="/timeline">
        See the full timeline
        <ArrowIcon />
      </Button>
    </section>
  )
}
