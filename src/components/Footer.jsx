import { useRef } from 'react'
import { Link } from 'react-router'
import Button from './Button.jsx'
import { getStage } from '../timeline.js'
import { useReveal } from '../lib/useReveal.js'
import './Footer.css'
import logoForLight from '../assets/logo-sky-blue-dark.svg'
import logoForDark from '../assets/logo-deep-blue-light.svg'

const columns = [
  {
    title: 'Competition',
    links: [
      { label: 'Categories', to: '/categories' },
      { label: 'Timeline', to: '/timeline' },
      { label: 'Prizes', href: '#prizes' },
      { label: 'Judges', href: '#judges' },
    ],
  },
  {
    title: 'Info',
    links: [
      { label: 'About', href: '#about' },
      { label: 'FAQ', to: '/faq' },
      { label: 'Past Winners', href: '#past-winners' },
      { label: 'Press', href: '#press' },
    ],
  },
  {
    title: 'Social',
    links: [
      { label: 'Instagram', href: '#instagram' },
      { label: 'LinkedIn', href: '#linkedin' },
    ],
  },
]

const deadline = getStage('deadline')

/** Site footer — Figma "Footer / Light" (294:1177) and "Footer / Dark" (336:662). */
export default function Footer() {
  const footerRef = useRef(null)
  useReveal(footerRef)

  return (
    <footer ref={footerRef} className="footer">
      <div className="footer__main">
        <div className="footer__cta">
          <h2 className="footer__cta-title" data-reveal>Ready to enter?</h2>
          <p className="footer__cta-text" data-reveal>
            Submissions close {deadline.date} at {deadline.time}. Free to enter, open to designers worldwide.
          </p>
          <Button color="red" className="footer__cta-button" href="#submit">
            Submit an Entry
          </Button>
        </div>

        <div className="footer__columns">
          {columns.map((column) => (
            <nav key={column.title} className="footer__column" aria-label={column.title} data-reveal data-reveal-stagger>
              <h3 className="footer__column-title">{column.title}</h3>
              <ul className="footer__list">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.to ? (
                      <Link className="footer__link" to={link.to}>
                        <span className="footer__label">{link.label}</span>
                      </Link>
                    ) : (
                      <a className="footer__link" href={link.href}>
                        <span className="footer__label">{link.label}</span>
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>

      <div className="footer__bar">
        <div className="footer__logo">
          <img
            className="footer__logo-img theme-light-only"
            src={logoForLight}
            width="466"
            height="287"
            loading="lazy"
            alt="Firehorse"
          />
          <img
            className="footer__logo-img theme-dark-only"
            src={logoForDark}
            width="466"
            height="287"
            loading="lazy"
            alt="Firehorse"
          />
        </div>
        <p className="footer__copyright">
          © 2026 Firehorse Design Competition. All rights reserved.{' '}
          <Link className="footer__privacy" to="/privacy">
            Privacy
          </Link>
        </p>
      </div>
    </footer>
  )
}
