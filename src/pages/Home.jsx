import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import ArrowIcon from '../components/ArrowIcon.jsx'
import Gradient from '../components/Gradient.jsx'
import CategoryReel from '../components/CategoryReel.jsx'
import StatementText from '../components/StatementText.jsx'
import TimelineCards from '../components/TimelineCards.jsx'
import { categories, categoryList, categoryVars } from '../categories.js'
import { getCurrentStage, getStage, stages as milestones } from '../timeline.js'
import { duration, ease, prefersReducedMotion } from '../lib/motion.js'
import { useMediaQuery } from '../lib/useMediaQuery.js'
import { useReveal } from '../lib/useReveal.js'
import { useStatements } from '../lib/useStatements.js'
import { homeFaqItems } from '../faq.js'
import gradientHero from '../assets/home/gradient-hero.webp'
import gradientHeroLeft from '../assets/home/gradient-hero-left.webp'
import gradientIntro from '../assets/home/gradient-intro.webp'
import gradientBeat from '../assets/home/gradient-beat.webp'
import gradientTurnA from '../assets/home/gradient-turn-a.webp'
import gradientTurnB from '../assets/home/gradient-turn-b.webp'
import gradientClosing from '../assets/home/gradient-closing.webp'
import horseHead from '../assets/home/horse-head.svg'
import iconPoster from '../assets/home/icon-poster.svg'
import iconWebApp from '../assets/home/icon-web-app.svg'
import iconMobileApp from '../assets/home/icon-mobile-app.svg'
import iconIllustration from '../assets/home/icon-illustration.svg'
import iconMotion from '../assets/home/icon-motion.svg'
import iconAll from '../assets/home/icon-all.svg'
import './Home.css'

const categoryIcons = {
  poster: iconPoster,
  'web-app': iconWebApp,
  'mobile-app': iconMobileApp,
  illustration: iconIllustration,
  motion: iconMotion,
}

// Image insets Figma puts around the two gradient sizes ([top, right, bottom, left] in %).
const WIDE_INSET = [6.86, 3.8, 7.21, 5.33]
const NARROW_INSET = [6.86, 5.74, 7.21, 5.69]

const yearBars = [
  { year: '1966', label: 'Missed It', tone: 'past' },
  { year: '2026', label: 'Your Turn', tone: 'now' },
  { year: '2086', label: 'Too Late', tone: 'future' },
]

// Answer card colours, in order; a sixth question would start again at red.
const FAQ_CARD_TONES = ['inferno', 'ember', 'blaze', 'afterglow']
const open = getStage('open')
const deadline = getStage('deadline')

const twoDigits = (index) => String(index + 1).padStart(2, '0')

/** Homepage — Figma "Homepage" (light 262:4137, dark 322:9254). */
export default function Home() {
  const pageRef = useRef(null)
  const phone = useMediaQuery('(width < 768px)')
  useReveal(pageRef)
  useStatements(pageRef)

  return (
    <div ref={pageRef} className="home">
      {/* Hero */}
      <section className="home-hero">
        <Gradient
          src={gradientHero}
          frame={[1280, 800]}
          x={698.66}
          y={535.48}
          width={1666.886}
          height={1385.513}
          rotate={-114.46}
          inset={[14.13, 11.78, 14.47, 11.73]}
        />
        <div className="home-hero__left-glow" aria-hidden="true">
          <Gradient
            src={gradientHeroLeft}
            frame={[1280, 800]}
            x={-516.56}
            y={401.91}
            width={1365.758}
            height={1153.594}
            rotate={-53.62}
            inset={[17.05, 14.44, 17.4, 14.39]}
            lazy
          />
        </div>
        <div className="home-hero__rule" aria-hidden="true" />
        <p className="home-hero__overline">
          Firehorse — 2026/2027 design competition <span className="home-hero__dot">· </span>
          <span className="home-hero__deadline">Entries close {deadline.listDate}</span>
        </p>
        <img className="home-hero__horse" src={horseHead} width="606" height="600" alt="" />

        <h1 className="home-hero__title">
          <span className="home-hero__year">2026</span> is the Year of the{' '}
          <span className="home-hero__accent">Fire Horse.</span>
        </h1>
        <div className="home-hero__ctas">
          <Button color="red" to="/categories">
            Submit an Entry
          </Button>
          <Button
            color="cinder"
            className="btn-dark-cream"
            href="#open-categories"
          >
            View Categories
            <ArrowIcon direction="down" />
          </Button>
        </div>
      </section>

      {/* Statement band */}
      <section className="home-statement">
        <h2 className="home-statement__title" data-reveal>Firehorse is an open design competition across five categories.</h2>
        <p className="home-statement__text" data-reveal>
          {categoryList}. AI is welcome but not required.
        </p>
        <p className="home-statement__dates" data-reveal>
          Submissions open {open.date} and close {deadline.date}.
        </p>
      </section>

      {/* Intro beat */}
      <section data-statement className="home-beat home-beat--inferno">
        <Gradient
          lazy
          src={gradientIntro}
          x={698.66}
          y={-264.52}
          width={1666.886}
          height={1385.513}
          rotate={-114.46}
          inset={NARROW_INSET}
        />
        <StatementText className="home-beat__text">This year, Firehorse invites designers to respond.</StatementText>
      </section>

      {/* About — once every sixty years */}
      <section className="home-about">
        <div className="home-about__headline-col">
          <h2 className="home-about__headline" data-reveal>
            Once every <span className="home-about__headline-accent">sixty years.</span>
          </h2>
          <p className="home-about__body" data-reveal>
            In the sixty-year cycle of the Chinese Zodiac, the Fire Horse returns only once. The current one
            began on February 17, 2026.
          </p>
        </div>

        <ol className="home-bars" aria-label="Fire Horse years" data-reveal>
          {yearBars.map((bar) => (
            <li key={bar.year} className={`home-bars__item home-bars__item--${bar.tone}`}>
              <div className="home-bars__fill">
                {/* The big year is part of the graphic: the label below says it in text. */}
                <span className="home-bars__year-box" aria-hidden="true">
                  <span className="home-bars__year">{bar.year}</span>
                </span>
              </div>
              <span className="home-bars__label">
                <span className="home-bars__label-year">{bar.year}</span>
                <span className="home-bars__label-sep"> · </span>
                {bar.label}
              </span>
            </li>
          ))}
        </ol>
      </section>

      {/* Second beat */}
      <section data-statement className="home-beat home-beat--ember">
        <Gradient
          lazy
          src={gradientBeat}
          x={621.33}
          y={-9.93}
          width={1781.381}
          height={1385.513}
          rotate={37.36}
          inset={WIDE_INSET}
        />
        <StatementText className="home-beat__text">Stay in control of the horse while riding into the fire.</StatementText>
        <StatementText className="home-beat__subtext">AI is powerful and fast. You decide where it goes.</StatementText>
      </section>

      {/* Category reel */}
      <CategoryReel />

      {/* Open categories */}
      <section id="open-categories" className="home-categories" aria-labelledby="open-categories-title">
        <div className="home-categories__header">
          <h2 id="open-categories-title" className="home-categories__overline" data-reveal>
            OPEN CATEGORIES
          </h2>
          <p className="home-categories__meta" data-reveal>5 categories · open to all</p>
        </div>

        <ul className="home-categories__grid">
          {categories.map((category, index) => (
            <li
              key={category.id}
              className={`home-card ${index < 3 ? 'home-card--third' : 'home-card--half'}`}
              data-reveal
              data-reveal-stagger
              data-category={category.id}
              data-ink={category.ink}
              style={categoryVars(category)}
            >
              <Link className="home-card__link" to={`/categories?category=${category.id}`}>
                <span className="home-card__icon">
                  <img src={categoryIcons[category.id]} width="24" height="24" alt="" />
                </span>
                <span className="home-card__text">
                  <span className="home-card__title">{category.briefName ?? category.name}</span>
                  <span className="home-card__tagline">{category.tagline}</span>
                </span>
                <span className="home-card__more">Learn more<ArrowIcon /></span>
              </Link>
            </li>
          ))}
          <li className="home-card home-card--wide" data-reveal data-reveal-stagger>
            <Link className="home-card__link" to="/categories?category=all">
              <span className="home-card__left">
                <span className="home-card__icon">
                  <img src={iconAll} width="24" height="24" alt="" />
                </span>
                <span className="home-card__text">
                  <span className="home-card__title">View all categories</span>
                  <span className="home-card__tagline">
                    Compare the full briefs, specs and judging for all five categories.
                  </span>
                </span>
              </span>
              <span className="home-card__more">See all briefs<ArrowIcon /></span>
            </Link>
          </li>
        </ul>
      </section>

      {/* Your turn */}
      <section data-statement className="home-beat home-beat--blaze">
        <Gradient
          lazy
          src={gradientTurnA}
          x={540.79}
          y={105.05}
          width={1781.381}
          height={1385.513}
          rotate={53.37}
          inset={WIDE_INSET}
        />
        <Gradient
          lazy
          src={gradientTurnB}
          x={1367.32}
          y={648.7}
          width={1781.385}
          height={1385.513}
          rotate={-139.63}
          inset={WIDE_INSET}
        />
        <StatementText className="home-beat__text">Your turn.</StatementText>
      </section>

      {/* Timeline teaser: swipeable cards on phones */}
      {phone ? <TimelineCards /> : <TimelineTeaser />}

      {/* Closing tagline */}
      <section data-statement className="home-beat home-beat--afterglow">
        <Gradient
          lazy
          src={gradientClosing}
          x={543.72}
          y={302.76}
          width={1666.886}
          height={1385.513}
          rotate={-29.26}
          inset={NARROW_INSET}
        />
        <StatementText className="home-beat__text">Let your flame run wild.</StatementText>
      </section>

      <FaqTeaser />
    </div>
  )
}

/**
 * Timeline teaser: the four stages as tabs, the FAQ teaser's pattern (click, or the arrow keys
 * to move and Enter or Space to choose). It opens on today's stage (Pacific time) and never moves
 * on by itself. Changing stage: the stage's bar fills (CSS), the text crossfades with a slight
 * rise and the 01-04 numeral rolls (GSAP), all on the motion tokens. Reduced motion: an instant
 * swap. Every stage's text sits in one grid cell, so the section never changes height.
 */
// Hidden stages sit at this opacity, not 0: invisible, but the browser keeps them drawn, so the
// first stage change doesn't stall while it draws the new text from scratch (~250ms measured).
// They're inert, so nothing in them can be clicked, tabbed to or read out.
const HIDDEN = 0.002

gsap.registerPlugin(ScrollTrigger)

function TimelineTeaser() {
  const [today] = useState(() => milestones.indexOf(getCurrentStage()))
  const [selected, setSelected] = useState(today)
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const runwayRef = useRef(null)
  const tabRefs = useRef([])
  const panelRefs = useRef([])
  const digitsRef = useRef(null)
  const stackRef = useRef(null)
  const shown = useRef(selected) // the stage on screen, to animate from
  const selectedRef = useRef(selected)
  useLayoutEffect(() => {
    selectedRef.current = selected
  }, [selected])
  const instant = useRef(false) // the next change skips its transition
  const scroll = useRef(null) // { trigger, pinned }, while scrolling drives the stages
  const lock = useRef(null) // { index, top }: a picked stage being scrolled to

  // Scrolling steps through the stages (not with reduced motion). From 768px wide, and when it
  // fits on the screen, the section pins for half a screen of scrolling per stage and snaps to
  // each one. On phones it's taller than the screen, so it doesn't pin: the stages advance while
  // its text is on screen, from when its top passes 70% of the screen until it reaches the top
  // (all four stages, tabs included, are in view by then). The pin is CSS position: sticky over a runway (Home.css), not
  // ScrollTrigger's own pin: that one switches the section to position: fixed and back, which
  // Chrome counts as a full-section layout shift each time.
  useLayoutEffect(() => {
    const section = sectionRef.current
    const track = trackRef.current
    const runway = runwayRef.current
    const steps = milestones.length - 1
    const follow = (index, now = false) => {
      // A tapped stage (phones) holds until scrolling reaches a different stage.
      if (lock.current?.from !== undefined) {
        if (index === lock.current.from) return
        lock.current = null
      }
      if (lock.current || index === selectedRef.current) return
      if (now) instant.current = true
      setSelected(index)
    }
    const mm = gsap.matchMedia()
    mm.add({ wide: '(min-width: 768px)', motion: '(prefers-reduced-motion: no-preference)' }, (context) => {
      const { wide, motion } = context.conditions
      if (!motion) return
      track.dataset.scroll = 'pin'
      let pinned = wide && section.offsetHeight <= window.innerHeight
      // Phones in landscape: the section is taller than the screen, but its text and tabs fit.
      // Pin it higher up, with those two centred on the screen (and no gap below the section).
      let above = 0 // how much of the section's top is off-screen while pinned
      if (wide && !pinned && window.matchMedia('(width < 1024px)').matches) {
        const box = section.getBoundingClientRect()
        const top = stackRef.current.getBoundingClientRect().top - box.top
        const height = tabRefs.current[0].getBoundingClientRect().bottom - box.top - top
        const spare = window.innerHeight - height
        if (spare >= 0) {
          pinned = true
          above = Math.round(Math.min(top - spare / 2, box.height - window.innerHeight))
          section.style.top = `${-above}px`
        }
      }
      if (!pinned) track.dataset.scroll = 'flow'
      const stageAt = (progress) =>
        pinned ? Math.round(progress * steps) : Math.min(steps, Math.floor(progress * milestones.length))
      const trigger = ScrollTrigger.create({
        trigger: pinned ? track : section,
        start: pinned ? `top+=${above} top` : 'top 70%',
        end: pinned ? () => `+=${runway.offsetHeight}` : 'top top',
        snap: pinned && {
          snapTo: 1 / steps,
          duration: { min: duration('--motion-fast'), max: duration('--motion-medium') },
          delay: 0.05,
          ease: ease('--ease-standard'),
        },
        onUpdate: (self) => {
          if (lock.current?.top !== undefined && Math.abs(self.scroll() - lock.current.top) < 2) lock.current = null
          follow(stageAt(self.progress))
        },
        onRefresh: (self) => follow(stageAt(self.progress), true),
      })
      scroll.current = { trigger, pinned, stageAt }
      follow(stageAt(trigger.progress), true)
      return () => {
        scroll.current = null
        section.style.top = ''
        delete track.dataset.scroll
      }
    })
    // A picked stage is being scrolled to; a wheel or touch from the person takes over again.
    // (A tapped stage on phones holds until scrolling reaches another stage; see follow.)
    const release = () => {
      if (lock.current?.top !== undefined) lock.current = null
    }
    window.addEventListener('wheel', release, { passive: true })
    window.addEventListener('touchstart', release, { passive: true })
    return () => {
      mm.revert()
      window.removeEventListener('wheel', release)
      window.removeEventListener('touchstart', release)
    }
  }, [])

  useLayoutEffect(() => {
    const panels = panelRefs.current
    const digits = digitsRef.current
    const from = shown.current
    shown.current = selected

    // First paint, a stage set on load, or reduced motion: straight to the stage.
    const now = instant.current
    instant.current = false
    if (from === selected || now || prefersReducedMotion()) {
      gsap.killTweensOf([...panels, digits])
      panels.forEach((panel, index) => gsap.set(panel, { opacity: index === selected ? 1 : HIDDEN, visibility: 'visible', y: 0 }))
      gsap.set(digits, { yPercent: (-100 * selected) / milestones.length })
      return
    }

    // A pick made while text is still changing clears every other stage at once, so fast
    // clicking never overlaps texts; otherwise the stage being left fades out. The incoming
    // text and the numeral start from wherever they are now.
    const changing = panels.some((panel) => gsap.isTweening(panel))
    panels.forEach((panel, index) => {
      if (index === selected) return
      if (changing || index !== from) {
        gsap.killTweensOf(panel)
        gsap.set(panel, { opacity: HIDDEN, y: 0 })
        return
      }
      gsap.to(panel, { opacity: HIDDEN, y: -8, duration: duration('--motion-base'), ease: ease('--ease-standard'), overwrite: true })
    })
    const next = panels[selected]
    if (gsap.getProperty(next, 'opacity') < 0.01) gsap.set(next, { y: 12 })
    gsap.to(next, { opacity: 1, y: 0, duration: duration('--motion-medium'), ease: ease('--ease-out'), overwrite: true })
    gsap.to(digits, {
      yPercent: (-100 * selected) / milestones.length,
      duration: duration('--motion-slow'),
      ease: ease('--ease-out'),
      overwrite: true,
    })
  }, [selected])

  useEffect(() => () => gsap.killTweensOf([...panelRefs.current, digitsRef.current]), [])

  const select = (index, event) => {
    // Phones (not pinned): the tabs sit below the text, so a tap just shows the stage; it holds
    // until scrolling reaches a different stage.
    if (scroll.current && !scroll.current.pinned) {
      const { trigger, stageAt } = scroll.current
      lock.current = { from: stageAt(trigger.progress) }
      setSelected(index)
      return
    }
    // Pinned: go to the stage's place in the scroll, and show it on the way.
    if (scroll.current) {
      const { trigger } = scroll.current
      const top = Math.round(trigger.start + (index / (milestones.length - 1)) * (trigger.end - trigger.start))
      lock.current = { index, top }
      setTimeout(() => {
        if (lock.current?.index === index) lock.current = null
      }, 1500)
      setSelected(index)
      window.scrollTo({ top, behavior: 'smooth' })
      return
    }
    setSelected(index)
    // Stacked layout, tapped or clicked (not a key press): bring the stage's text into view if
    // it's off-screen above the tabs.
    const stack = stackRef.current
    if (!stack || event.detail === 0 || !window.matchMedia('(width < 1024px)').matches) return
    const { top, bottom } = stack.getBoundingClientRect()
    if (top >= 0 && bottom <= window.innerHeight) return
    stack.scrollIntoView({ block: 'nearest', behavior: prefersReducedMotion() ? 'instant' : 'smooth' })
  }

  const onKeyDown = (event, index) => {
    const last = milestones.length - 1
    const next = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowDown: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    tabRefs.current[next]?.focus()
  }

  return (
    <div ref={trackRef} className="home-timeline-track">
      <section ref={sectionRef} className="home-timeline" aria-label="Timeline">
        <div className="home-timeline__progress">
          <p className="home-timeline__overline" aria-hidden="true">
            TIMELINE — STEP {selected + 1} OF {milestones.length}
          </p>
          <div className="home-timeline__bars" aria-hidden="true">
            {milestones.map((milestone, index) => (
              <span
                key={milestone.id}
                className="home-timeline__bar"
                data-active={index === selected}
                style={{ '--milestone-color': milestone.color }}
              />
            ))}
          </div>
        </div>

        <div className="home-timeline__detail">
          <div ref={stackRef} className="home-timeline__stack">
            {milestones.map((milestone, index) => (
              <div
                key={milestone.id}
                ref={(node) => {
                  panelRefs.current[index] = node
                }}
                id={`home-timeline-panel-${milestone.id}`}
                className="home-timeline__text"
                role="tabpanel"
                aria-labelledby={`home-timeline-tab-${milestone.id}`}
                data-active={index === selected}
                inert={index !== selected}
              >
                <p className="home-timeline__date">{milestone.listDate}</p>
                <h2 className="home-timeline__title">{milestone.name}</h2>
                <p className="home-timeline__body">{milestone.body}</p>
                <Button color={milestone.buttonColor} className="home-timeline__button" to="/timeline">
                  See the full timeline
                  <ArrowIcon />
                </Button>
              </div>
            ))}
          </div>
          {/* As in the FAQ teaser: a changed stage is read out (the tab itself says its name). */}
          <p className="visually-hidden" aria-live="polite">
            {`${milestones[selected].listDate}. ${milestones[selected].body}`}
          </p>
          <p className="home-timeline__number" aria-hidden="true">
            <span className="home-timeline__digits-window">
              <span ref={digitsRef} className="home-timeline__digits">
                {milestones.map((milestone, index) => (
                  <span key={milestone.id} style={{ color: milestone.color }}>
                    {twoDigits(index)}
                  </span>
                ))}
              </span>
            </span>
          </p>
        </div>

        <ul className="home-timeline__milestones" role="tablist" aria-label="Timeline stages">
          {milestones.map((milestone, index) => (
            <li
              key={milestone.id}
              className="home-timeline__milestone"
              role="presentation"
              data-active={index === selected}
              style={{ '--milestone-color': milestone.color }}
            >
              <button
                type="button"
                role="tab"
                id={`home-timeline-tab-${milestone.id}`}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                className="home-timeline__tab"
                aria-selected={index === selected}
                aria-controls={`home-timeline-panel-${milestone.id}`}
                tabIndex={index === selected ? 0 : -1}
                onClick={(event) => select(index, event)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                <span className="home-timeline__marker" aria-hidden="true" />
                <span>
                  {milestone.name}
                  {index === today && <span className="home-timeline__now">Now</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>
      <div ref={runwayRef} className="home-timeline__runway" aria-hidden="true" />
    </div>
  )
}

/**
 * FAQ teaser: the questions are tabs, the answer card is their panel (manual activation:
 * arrows move focus, Enter or Space selects, as on the category wheel).
 */
function FaqTeaser() {
  const [selected, setSelected] = useState(0)
  const tabRefs = useRef([])
  const cardRef = useRef(null)
  const active = homeFaqItems[selected]
  const tone = FAQ_CARD_TONES[selected % FAQ_CARD_TONES.length]

  const select = (index, event) => {
    setSelected(index)
    // Stacked layout, tapped or clicked (not a key press): bring the card into view if it's
    // off-screen, so the answer isn't hidden below the list.
    const card = cardRef.current
    if (!card || event.detail === 0 || !window.matchMedia('(width < 1024px)').matches) return
    const { top, bottom } = card.getBoundingClientRect()
    if (top >= 0 && bottom <= window.innerHeight) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    card.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  const onKeyDown = (event, index) => {
    const last = homeFaqItems.length - 1
    const next = {
      ArrowDown: index === last ? 0 : index + 1,
      ArrowUp: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    tabRefs.current[next]?.focus()
  }

  return (
    <section className="home-faq" data-tone={tone} aria-labelledby="home-faq-title">
      <div className="home-faq__list-col">
        <h2 id="home-faq-title" className="home-faq__title" data-reveal>
          Questions?
        </h2>
        <ol className="home-faq__list" role="tablist" aria-orientation="vertical" aria-labelledby="home-faq-title">
          {homeFaqItems.map((item, index) => (
            <li key={item.question} className="home-faq__item" role="presentation" data-reveal data-reveal-stagger>
              <button
                type="button"
                role="tab"
                id={`home-faq-tab-${index}`}
                ref={(node) => {
                  tabRefs.current[index] = node
                }}
                className="home-faq__question"
                aria-selected={index === selected}
                aria-controls="home-faq-card"
                tabIndex={index === selected ? 0 : -1}
                onClick={(event) => select(index, event)}
                onKeyDown={(event) => onKeyDown(event, index)}
              >
                <span className="home-faq__number">{twoDigits(index)}</span>
                <span className="home-faq__question-text">{item.question}</span>
              </button>
            </li>
          ))}
        </ol>
        <Button color="red" className="home-faq__all btn-dark-cream" to="/faq">
          See all questions
        </Button>
      </div>

      <div
        ref={cardRef}
        id="home-faq-card"
        className="home-faq__card"
        data-reveal
        role="tabpanel"
        aria-labelledby={`home-faq-tab-${selected}`}
      >
        {/* Every answer sits in the same grid cell, so the card is as tall as the longest one
            and doesn't jump; only the selected one shows. Screen readers get the live copy.
            TODO(motion): swap the CSS crossfade for a GSAP one. */}
        <div className="home-faq__stack" aria-hidden="true">
          {homeFaqItems.map((item, index) => (
            <div key={item.question} className="home-faq__slide" data-active={index === selected}>
              <p className="home-faq__card-number">{twoDigits(index)}</p>
              <div className="home-faq__answer">
                <p className="home-faq__answer-question">{item.question}</p>
                <p className="home-faq__answer-text">{item.shortAnswer}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="visually-hidden" aria-live="polite">
          <h3>{active.question}</h3>
          <p>{active.shortAnswer}</p>
        </div>
        <div className="home-faq__card-footer">
          <p className="home-faq__card-prompt">Still wondering?</p>
          <Button color="cinder" to="/ask" state={{ from: '/' }}>
            Ask Firehorse
          </Button>
        </div>
      </div>
    </section>
  )
}
