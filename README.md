# Firehorse

A fictional design competition for the 2026 Year of the Fire Horse, a Chinese zodiac sign that returns only once every sixty years. Firehorse invites designers to enter work in five categories, and its message is simple: AI is welcome as a tool, but never required.

> "Stay in control of the horse while riding into the fire."

**Live site:** [firehorse-tan.vercel.app](https://firehorse-tan.vercel.app)
**Case study:** [veraguber.com/firehorse-case-study](https://www.veraguber.com/firehorse-case-study)

Firehorse is a self-initiated portfolio project. The brand, UX/UI and front end were designed and built by one designer, working with AI tools throughout.

## Features

- **Seven pages:** Home, Categories, Timeline, FAQ, Ask Firehorse (`/ask`), Privacy and a branded 404
- **Dark and Light themes:** Dark by default, with the choice saved in the browser
- **Responsive** from 320px phones to wide screens
- **Fire landing animation:** a WebGL burn effect on a visitor's first visit (replay it with `?intro`), skipped for reduced motion or when WebGL isn't available
- **Motion:** a cycling category word reel, a spinning turntable wheel on the Categories page, a scroll-driven homepage timeline (swipe cards on phones) and fade-up reveals, built with GSAP and CSS
- **Ask Firehorse:** an AI assistant that answers questions about the competition only, powered by the Claude API
- **Accessibility:** keyboard support, visible focus, screen-reader friendly animations, 44px touch targets on phones, 200% zoom support and reduced-motion support

## Tech stack

| Area | Tools |
| --- | --- |
| Front end | React, Vite, React Router |
| Styling | Plain CSS with design tokens as CSS custom properties (Light and Dark) |
| Motion | GSAP, CSS animations, a WebGL shader for the fire intro |
| Fonts | Adobe Fonts (RL Folklor, ITC Avant Garde Gothic Pro, Neue Haas Grotesk Text) |
| AI assistant | Claude API (Claude Haiku) through a Vercel serverless function |
| Rate limits | Upstash Redis |
| Bot protection | Vercel BotID |
| Hosting | Vercel, deployed automatically on every push to `main` |
| Linting | oxlint |
| Design | Figma, Claude Design, Adobe Illustrator, Adobe Firefly |

## Getting started

Requires Node.js (built with Node 24).

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run lint     # lint with oxlint
npm run preview  # preview the production build
```

### Environment variables

Create a `.env.local` file in the project root (it is gitignored, so never commit it):

```bash
ANTHROPIC_API_KEY=your-key-here
```

The assistant also uses Upstash Redis for rate limits (`KV_REST_API_URL`, `KV_REST_API_TOKEN`). These are set in Vercel and can go in `.env.local` too; without them, the chat falls back to a simple in-memory limit. Without an API key, the chat replies "Firehorse is resting."

For a custom domain, set `VITE_SITE_URL` in Vercel's build settings.

## Project structure

```
api/
  chat.js                  Serverless function for Ask Firehorse
  _lib/                    System prompt loader (prompt.js) and rate limits (rateLimit.js)
assets/                    Design source files (logo and favicon SVGs)
docs/
  ask-firehorse-assistant.md   The assistant's instructions and facts
  site-audit.md            Accessibility, performance and design decisions
public/
  og-image.png             Social share image (1200 × 630)
src/
  components/              Nav, footer, buttons, wheel, settings drawer and more
  pages/                   One component and stylesheet per page
  lib/                     Hooks and helpers (chat, reveals, statements)
  lib/chatConfig.js        Question length, turns, rate limits and fixed replies
  styles/tokens.css        Colors, type, spacing and motion tokens
  categories.js            The five categories and their briefs
  timeline.js              Competition dates (the main source for dates)
  faq.js                   FAQ questions and answers
  pageMeta.js              Page titles, descriptions and sharing tags
  routes.js                The list of pages
  theme.js                 Theme switching
vercel.json                Hosting settings (ships the facts file with the function)
vite-plugin-api.js         Runs /api/chat under npm run dev
vite-plugin-site.js        Writes a page per route, 404.html, robots.txt and sitemap at build time
```

## Updating content

- **Dates:** change them in `src/timeline.js`. The site reads every date from there, except the fallback descriptions in `index.html` and the assistant's facts in `docs/ask-firehorse-assistant.md`, so update those too.
- **The assistant's facts:** edit `docs/ask-firehorse-assistant.md`, then restart the dev server.
- **Share image:** the deadline in `public/og-image.png` and in its alt text (`og:image:alt` in `index.html`) is set by hand, so update both if the date changes.

## How the assistant stays safe and cheap

Ask Firehorse isn't trained on anything. Each question is sent with a facts file, so answers stay on topic and are easy to update. Every request is checked for the site's own origin, a bot check, a question length limit, 10 questions per conversation and a rate limit (10 a minute, 30 a day). The API account runs on a small prepaid credit with auto-reload off, so the worst case is the chat pausing, never a surprise bill.

## Credits

Brand fonts are licensed through Adobe Fonts and are not included in this repository. Firehorse is a fictional competition: there is no real entry process, and the contact address is a placeholder.
