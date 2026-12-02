import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Route, Routes, useLocation, useNavigationType } from 'react-router'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import SettingsDrawer from './components/SettingsDrawer.jsx'
import { usePageMeta } from './lib/usePageMeta.js'
import NotFound from './pages/NotFound.jsx'
import { notFoundMeta, pageMeta } from './pageMeta.js'
import { routes } from './routes.js'
import { useTheme } from './theme.js'
import './App.css'

const SCROLL_KEY = 'firehorse-scroll'

function loadScrollPositions() {
  try {
    return new Map(JSON.parse(sessionStorage.getItem(SCROLL_KEY)) ?? [])
  } catch {
    return new Map()
  }
}

function saveScrollPositions(positions) {
  try {
    // The last 50 entries are plenty.
    sessionStorage.setItem(SCROLL_KEY, JSON.stringify([...positions].slice(-50)))
  } catch {
    // Storage unavailable: Back still works, from the top of the page.
  }
}

export default function App() {
  const [theme, setTheme] = useTheme()
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const drawerOpener = useRef(null)
  const mainRef = useRef(null)
  const { pathname, key } = useLocation()
  const navigationType = useNavigationType()

  // Trailing slashes shouldn't stop a link from being marked current.
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  const activeRoute = routes.find((route) => route.path === normalizedPath)
  const meta = activeRoute ? pageMeta[activeRoute.id] : notFoundMeta

  const shownMeta = useRef(meta)

  usePageMeta(meta)

  // Where each visited page was scrolled to, by history entry, so Back (or closing the chat)
  // returns to the same spot, even after a refresh (kept for the tab). Scrolls after a
  // navigation has started belong to the new entry (history.state already has its key) and
  // aren't counted for the old one.
  const scrollByEntry = useRef(null)
  if (scrollByEntry.current === null) scrollByEntry.current = loadScrollPositions()
  const entryKey = useRef(key)
  const lastNavigation = useRef(navigationType)
  useLayoutEffect(() => {
    entryKey.current = key
    lastNavigation.current = navigationType
  }, [key, navigationType])

  useEffect(() => {
    let frame = 0
    function remember() {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const current = window.history.state?.key ?? 'default'
        if (current !== entryKey.current) return
        scrollByEntry.current.set(current, window.scrollY)
        saveScrollPositions(scrollByEntry.current)
      })
    }
    window.addEventListener('scroll', remember, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', remember)
    }
  }, [])

  // New page: start at the top (or at the #section in the address, or where it was left when
  // going back). After the first one, keyboard and screen reader users continue from the new
  // page's content, and its title is read out.
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    const section = hash && document.getElementById(hash)
    const saved = lastNavigation.current === 'POP' ? scrollByEntry.current.get(entryKey.current) : undefined
    if (saved !== undefined) window.scrollTo({ top: saved, behavior: 'instant' })
    else if (section) section.scrollIntoView({ behavior: 'instant' })
    else window.scrollTo({ top: 0, behavior: 'instant' })

    if (shownMeta.current === meta) return
    shownMeta.current = meta
    // Focus pages (the chat) put focus where they need it themselves.
    mainRef.current?.focus({ preventScroll: true })
    setAnnouncement(meta.title)
  }, [meta])

  // Settings on wide screens, the menu below 1024px: one drawer, two openers.
  function openDrawer(event) {
    drawerOpener.current = event.currentTarget
    setSettingsOpen(true)
  }

  function closeDrawer() {
    setSettingsOpen(false)
    // <dialog> restores focus itself, except where a click doesn't focus a button (Safari).
    drawerOpener.current?.focus({ preventScroll: true })
  }

  // A page link in the menu: focus goes to the new page instead of back to the menu button.
  function followDrawerLink() {
    drawerOpener.current = null
    setSettingsOpen(false)
  }

  function skipToContent(event) {
    event.preventDefault()
    mainRef.current.focus()
    mainRef.current.scrollIntoView({ behavior: 'instant' })
  }

  const announcer = (
    <p className="visually-hidden" aria-live="polite">
      {announcement}
    </p>
  )

  // The chat: the page on its own, no nav, footer or Settings.
  if (activeRoute?.focus) {
    const { Component } = activeRoute
    return (
      <>
        <Component />
        {announcer}
      </>
    )
  }

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={skipToContent}>
        Skip to content
      </a>
      <Nav
        current={activeRoute?.id}
        settingsOpen={settingsOpen}
        onOpenSettings={openDrawer}
      />
      <main ref={mainRef} id="main" className="app__main" tabIndex={-1}>
        <Routes>
          {routes.map(({ id, path, Component }) => (
            <Route key={id} path={path} element={<Component />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <SettingsDrawer
        open={settingsOpen}
        current={activeRoute?.id}
        onClose={closeDrawer}
        onNavigate={followDrawerLink}
        theme={theme}
        onThemeChange={setTheme}
      />
      {announcer}
    </div>
  )
}
