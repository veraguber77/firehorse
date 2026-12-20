/**
 * Titles and descriptions for search results, browser tabs and link previews, one per page.
 * Plain data (its only import is the plain-data timeline): the app uses it (App.jsx) and so does
 * the build, which writes an HTML file per page with these in its <head> (vite-plugin-site.js).
 * Ids match src/routes.js. The home entry is also what index.html falls back to.
 * `preload`: the page's first-screen art in src/assets, so the browser asks for it at once
 * instead of after the script has run.
 */
import { getStage } from './timeline.js'

const deadline = getStage('deadline')

/**
 * The live address, used for canonical links, og:url, the sitemap and the sharing image.
 * VITE_SITE_URL overrides it (e.g. once there's a custom domain). index.html spells it out too.
 */
export const DEFAULT_SITE_URL = 'https://firehorse-tan.vercel.app'

export const pageMeta = {
  home: {
    path: '/',
    title: 'Firehorse — 2026/2027 design competition',
    description:
      `Firehorse is a free design competition for the 2026 Year of the Fire Horse. Five categories, AI optional, you stay in control. Entries close ${deadline.listDate}.`,
    preload: ['home/gradient-hero.webp', 'home/horse-head.svg'],
  },
  categories: {
    path: '/categories',
    title: 'Categories — Firehorse',
    description:
      'Five ways in: Poster, Web App, Mobile App, Illustration and Motion. What to submit, the format and how each category is judged.',
    preload: ['picker/gradient.webp'],
  },
  timeline: {
    path: '/timeline',
    title: 'Timeline — Firehorse',
    description:
      'Firehorse runs in four stages: submissions open, entry deadline, judging and the winners’ reveal. See the dates for each one.',
    preload: ['timeline/gradient-intro-a.webp', 'timeline/gradient-intro-b.webp'],
  },
  faq: {
    path: '/faq',
    title: 'FAQ — Firehorse',
    description:
      'Who can enter, whether AI is allowed, the key dates, the categories, judging and prizes: everything people ask us about Firehorse.',
    preload: ['faq/gradient.webp'],
  },
  ask: {
    path: '/ask',
    title: 'Ask — Firehorse',
    description:
      'Ask the Firehorse assistant about the 2026/2027 competition: categories, dates, rules and judging.',
    preload: [],
  },
  privacy: {
    path: '/privacy',
    title: 'Privacy — Firehorse',
    description:
      'What the Firehorse site does with your data: settings saved in your browser, chat questions sent to Anthropic’s Claude API, spam checks, and no tracking.',
    preload: [],
  },
}

export const notFoundMeta = {
  path: null,
  title: 'Page not found — Firehorse',
  description: 'This page doesn’t exist, or it has moved.',
  preload: ['faq/gradient.webp'],
}
