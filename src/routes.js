import Home from './pages/Home.jsx'
import Categories from './pages/Categories.jsx'
import Timeline from './pages/Timeline.jsx'
import Faq from './pages/Faq.jsx'
import Ask from './pages/Ask.jsx'
import Privacy from './pages/Privacy.jsx'

/**
 * One entry per page. `id` is the value passed to <Nav current>;
 * entries with `inNav` appear as nav links, in this order. `focus` pages (the chat) are shown
 * on their own, without the site nav, footer and Settings.
 */
export const routes = [
  { id: 'home', path: '/', label: 'Home', Component: Home },
  { id: 'categories', path: '/categories', label: 'Categories', Component: Categories, inNav: true },
  { id: 'timeline', path: '/timeline', label: 'Timeline', Component: Timeline, inNav: true },
  { id: 'faq', path: '/faq', label: 'FAQ', Component: Faq, inNav: true },
  { id: 'ask', path: '/ask', label: 'Ask Firehorse', Component: Ask, focus: true },
  { id: 'privacy', path: '/privacy', label: 'Privacy', Component: Privacy },
]

export const navLinks = routes.filter((route) => route.inNav)
