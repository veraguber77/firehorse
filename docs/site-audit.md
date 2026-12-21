# Site audit

November 25, 2026. Production build of this branch (started from commit 1621a5b). Pages: `/`, `/categories` (Poster, Web App, Mobile App, Illustration, Motion, All), `/timeline`, `/faq`, 404, and `/ask` (added Dec 1, its own section below). Rechecked after merging the later Homepage and Timeline changes (fire graphic removed, hero gradients, horses); contrast ratios over the hero art are from before those changes.

**Pass** = checked, fine. **Fixed** = was wrong, changed here. **Fail** = still wrong, needs a decision. **Not run** = not checked.

## Decisions for you

1. Contrast fails (table below). Recommendation: start with the body-size text (grey labels, FAQ names, home statement text, dark picker one-liner).
2. Adobe Fonts: done. They load in the background; the page shows resized Arial until every weight has downloaded, then switches once. Mobile medians of 3 are now `/` 86 (70 to 90 across runs on a busy machine), `/categories` 90, `/timeline` 94, `/faq` 96; first paint about 0.9s; CLS 0.000 to 0.003. LCP is 2.7 to 3.6s (target 2.5s). If Adobe's server fails or hangs, the page still shows (tested in Chrome, WebKit, Firefox). The table under Performance is from before this change.
3. Site address: done (Dec 20). https://firehorse-tan.vercel.app, written in `index.html` and as `DEFAULT_SITE_URL` in `src/pageMeta.js`. Canonical, og:url, robots.txt and the sitemap use it. For a custom domain, set `VITE_SITE_URL` in the host's build settings and it replaces the address everywhere.
4. Social image: done (Dec 20). `public/og-image.png` (1200 x 630), with `og:image:alt` in `index.html`. The deadline (Feb 5, 2027) in the image and in `og:image:alt` is typed by hand, not taken from `src/timeline.js`: if the date changes, update both.
5. Favicon: done (Nov 27), rebuilt Dec 1. The vector horse head: black in a light browser, white in a dark one. The muzzle used to touch the right edge (read as a cut-off face with a grey pixel line); it now sits on a 32-unit grid with 2 units of padding on top, left and right (1px at 16, 2px at 32), the neck's flat bottom on the bottom edge, and the left, right and bottom edges on whole pixels. PNGs: `favicon-32.png` (light) and `favicon-32-dark.png` (dark, new), and the home-screen icons (180, 192, 512) on cream with 10% padding. Checked at 16, 32 and 180.
6. 404 page: new, not in Figma (FAQ header layout and gradient, two-tone title, two buttons). Please approve.
7. Page titles and descriptions are new copy in `src/pageMeta.js`. Please check.
8. Placeholder links below need real targets. On `/faq`, the footer's About link jumps to the FAQ topic "About".

## Accessibility

| Check | Result |
| --- | --- |
| axe, 42 runs on the merged build (every page and selection, both themes, 1280 and 390, drawer open) | Only contrast fails |
| One h1 per page, heading order, unique ids | Pass |
| header, nav, main, footer landmarks | Pass |
| Skip link first in the tab order, moves focus to main | Fixed (added) |
| Page change: focus to main, title read out, start at top | Fixed (added) |
| Links to a #section on load | Fixed (they jumped back to the top) |
| Timeline current step after a jump | Fixed (position based, shared with the FAQ). Tested at 390 and 1280 in Chrome, Firefox, WebKit |
| Every control reachable by keyboard, no traps | Pass at 1280 |
| Focus ring 3:1 on the colour bands | Fixed. Buttons were 1.0 to 2.5 on Inferno, Ember, Blaze, Afterglow; now in the band's ink. ALL's ring moved onto its disc |
| Wheel: radio group, arrow keys, Home/End, Enter/Space, live readout | Pass (Dec 20: arrows choose, as the radio pattern expects; Enter or Space also select) |
| Drawer: focus, Esc, return of focus, name | Pass |
| Home FAQ teaser (Nov 29): tablist, arrows Up/Down (and Home/End) move focus, Enter or Space selects, answer card live | Pass in Chrome: 1280, 1024, 768, 390, both themes, all five questions; card height never changes; on phones a tap scrolls the card into view |
| Reduced motion | Pass by reading the CSS and JS: every transition has a rule for it |
| 200% browser zoom (1280) | Pass: no sideways scroll, no text past the edge |
| Text-only 200% at 1280 | Fixed (Nov 27): long words break, nowrap labels and buttons wrap when they don't fit. The big years in the Home bars are sized to their bar (container units), and each label under a bar now says its year too |
| Text-only 200%, home FAQ teaser (Nov 29) | Fixed: the list numbers broke into "0 / 1" and ran into the next row; they now grow. The card's number and answer stay inside the card at 1280 and 390. A long word in the answer can break mid-word (the site-wide rule) |
| Text-only 200% at 390 | Fixed (Nov 27): no sideways scroll on any page, no text cut off. Simulated in Chrome (every font size doubled); real Firefox and Safari text zoom not run. At normal size, every page and width is pixel-identical apart from a 0.02px rounding change in the reel |
| Screen readers, real iOS Safari, real Android | Not run |

### Contrast fails

Measured on rendered pixels at 1280 and 390. Body text needs 4.5, large text 3. Nothing here was changed.

| Where | Theme | Ratio | Suggested fix |
| --- | --- | --- | --- |
| `/categories` >= 1280, picker one-liner over the orange art (every selection) | Dark | Fixed (Nov 27): two lines at every width, lowest now 6.51 | — |
| `/categories` "Five", Web App / Mobile App | Light | 2.01 / 2.40 | Ember 700 is 3.09, Blaze 700 3.63 |
| `/` hero "2026" | Light | 1.89 at the worst | Ember 700 is 3.09 |
| `/` "Enter with a", 14px Ember | Light | 2.01 | Ember 800 is 5.05 |
| `/` reel "Web App" | Light | 2.01 | Ember 700, or Cinder on an Ember band |
| `/` "This year, Firehorse invites..." | Both | 2.15 | Cinder text (Cinder on Ember is 9.03) |
| `/` "Stay in control of the horse..." | Both | 2.15 | Cinder text |
| `/` "Your turn." and 2086 on Blaze | Both | 2.56 | Cinder text is 7.58 |
| `/` statement text, neutral-300 on Afterglow | Light | 3.40 | Kindling 100 is 5.32 |
| `/` grey labels "Open categories", "Timeline — step 1 of 4" (neutral-500) | Light | 3.66 | neutral-600 is 7.72 |
| `/` FAQ teaser inactive questions, now 55% Cinder (was grey neutral-500, 3.66), 17px below about 930px | Light | 4.38 (passes at 1024 and up, where it's large; Dark is 6.08) | 60% (5.19), as for the chips below |
| `/faq` "Firehorse", 12px Inferno | Light | Fixed (Dec 1): Inferno 700, 4.58 | — |
| Footer copyright, 12px neutral-500 | Light | 3.91 | neutral-600 is 8.24 |
| Footer column titles, 17px Inferno at 390 | Light | 3.29 (passes at 1280, where it's large) | Inferno 700 |
| `/timeline` Winners body, 85% cream on Afterglow | Both | 4.33 | 90% is 4.65 |
| `/timeline` inactive steps, 55% cream on Afterglow | Both | 2.73, accepted (Nov 29): inactive steps, kept at 55% on request | — |
| Inactive chips at 390, 55% Cinder | Light | 4.38 `/timeline`, 4.45 `/faq` | 60% (5.19 on Kindling 300) |
| `/` FAQ "Questions?" title, in the selected question's colour (Nov 29) | Light | Inferno 3.08, Afterglow 4.98 pass; Ember 2.01, Blaze 2.40 fail (large text, needs 3; kept on request) | Ember 700 is 3.09, Blaze 700 3.63 |
| `/` FAQ "Questions?" title, as above | Dark | Pass: Inferno 5.89, Ember 9.03, Blaze 7.58, Afterglow 3.64 | — |
| `/` FAQ answer card (Nov 29): Cinder on Inferno 5.89, Ember 9.03, Blaze 7.58; Kindling 100 on Afterglow 5.32 | Both | Pass | — |
| Wheel labels #8a8a93 at 390 (15px) | Light | 3.34 (passes at 1280; Dark is 5.88) | Cinder 400 is 5.20 |
| `/ask` "ASK FIREHORSE" header overline, 14px bold Inferno | Light | 3.08, accepted (Dec 1): kept Inferno 600 on request (Dark is 5.89) | — |
| `/ask` "Firehorse" label above its bubbles, 12px | Light | Fixed (Dec 1): Inferno 700, 4.58 (Dark uses Kindling 100) | — |
| `/ask` typing dots, Inferno on Kindling 600 (there's also screen-reader text) | Light | 2.66, accepted (Dec 1): kept Inferno 600 on request (Dark, Ember on Cinder 500, is 5.20) | — |

## Accessibility and responsiveness scan (Dec 20)

Three checks on the dev server, every page (Home, Categories, Timeline, FAQ, `/ask`, Privacy, 404) in Dark and Light: WCAG 2.1 AA (axe, keyboard, screen reader tree, reduced motion), widths 320 to 1440 plus phone landscape and 200% zoom on a phone, and the interactive pieces by mouse, keyboard, touch and screen reader. Set `firehorse-intro-seen=1` in localStorage before testing, or the intro makes the page inert and axe reports nothing.

**Fixed (Dec 20)**
- The gradient statements (Home, Timeline closing) were silent to screen readers: SplitText put a label on the `<p>` and hid every line. Now `src/components/StatementText.jsx` renders the animated sentence `aria-hidden` plus one visually hidden copy; SplitText uses `aria: 'none'`. Each sentence is read once; no pixel change and the same animation, both themes.
- `/ask`: Esc with text in the input clears it and stays; with the input empty it leaves as before.
- `/ask`: focus goes to the h1 (`tabIndex={-1}`, no ring) on arrival, from an in-site link or a direct visit.
- `/ask`: the scrolling conversation (a Tab stop in Chrome when it overflows) shows the site focus ring, inset 2px; none on a mouse click.
- Fire intro: when the sheet has burned away, focus moves to `#main` (on `/ask`, to its h1), so screen readers start at the page and the next Tab reaches the page's first link. Checked by keyboard on `/`, `/privacy` and `/ask`, both themes. Nothing else about the intro changed.
- Categories wheel: arrow keys, Home and End now choose the category (the radio pattern), so it reads as checked and Tab returns to it. The 0.7s spin takes over on each press, so fast presses don't pile up; reduced motion snaps. Space and Enter still work.

- Tap targets on touch (`pointer: coarse`), nothing changes on screen: the `/ask` chips on phones (36px) get an invisible 44px hit area, sized from the centre; the rows are 6px apart, so neighbouring areas share 2px and each chip has 42px to itself. The homepage timeline stage tabs (31–34px) get an invisible 44px hit area. The footer Privacy link gets 44 × 44 from inline padding; at 768 its underline is 1px longer (rounding at that position), 390 and 1024 are pixel-identical. A tap anywhere in the `/ask` message box puts the cursor in the input. Checked with touch emulation at 320, 390, 768, 1024 and 844 × 390, both themes; mouse unchanged.

- 200% zoom on a phone (rules only at 260px wide and below, so phones at normal zoom, 320px and up, are unchanged: screenshots at 320, 390, 768 and 1280 match the commit before, both themes): the nav drops its Submit button and the Menu button stays on screen (below about 173px the logo also shrinks, keeping its shape). The menu has no Submit link of its own; its Categories link goes to the same page, and the footer has Submit. The footer link columns become one column, so nothing overlaps or breaks mid-word. "PRIVACY." shrinks to fit between the gutters. Checked at 160, 180, 195 and 260 (2× screen) on every page, both themes: no sideways scroll, the menu opens.

- `/ask`: when no answer comes (a network error, a timeout, or "Firehorse is resting"), the question goes back in the input, so one Enter or Send asks it again (`useChat.js` hands it back, `Ask.jsx` puts it in the input unless something new was typed while waiting). The error message looks the same. The rate-limit and 10-question replies are answers, so their question stays cleared; `api/chat.js` is unchanged. Tested with `/api/chat` mocked in the browser (no real calls): server error reply, failed and timed-out requests, the two limit replies, typing during the wait, Enter and the Send button, a chip on a phone (no keyboard forced open), both themes.

- Categories wheel: labels are `max(4.25cqw, min(0.75rem, 5cqw))`. They grow towards 0.75rem on small wheels and with bigger text settings, but stop at 5cqw: past that, the two labels at the back of the tilted wheel run together ("ILLUSTRATIONMOTION" at 12px on a 174px wheel). Now 12px at 320 (was 11.6), 8.3px at 200% zoom on a 390 phone (was 7.0), 6.8px at 160 (was 5.8); with the text setting doubled, 13.6px at 320 and 16.6px at 390. No labels touch in any wheel position (at least 6.8px apart). On touch, the ALL hub has an invisible tap area of at least 44 × 44 on screen (58px tall before the 40° tilt): 45 × 45 at 195, 46 × 46 at 160. 390px and up look the same as before (screenshots at 390, 768, 1024 touch and 1280 match the previous commit, both themes).

- Homepage timeline in phone landscape (row 15): fixed. The section (524px) is taller than the screen, so it didn't pin, and the stages advanced while their text was still coming in; "Submissions open" was gone before it was fully on screen. Below 1024px wide, when the text and tabs fit but the whole section doesn't, it now pins with those two centred (`TimelineTeaser` in `Home.jsx`). Checked in Chrome at 844 × 390, 844 × 340 and 932 × 430: all four stages show, both scroll directions. 768, 1024 and 1280 scroll as before. Not tested in Safari or on a real phone. At 1024 and wider, windows too short for the section still don't pin.

**Deliberate, won't fix:** the homepage word reel loops with no pause control.

**Deliberate, won't fix:** the fire intro shows no visible hint (the pulsing pointer is the hint), has no focus ring on the sheet, and Esc doesn't skip it; how it looks, starts and plays stays as it is.

**Decided:** colour and contrast are deliberate and stay as they are: cream on Blaze ("Your turn.", 2086), the Light statement subtext on Afterglow, the 85% Winners text, neutral-500 small text in Light, 55% inactive chips and tabs, the Light wheel labels, cream on Ember and Inferno, and the Light hero "2026".

### Open items

None left.

### Won't fix

Nice to haves, decided Dec 20.

| Page | Width | What's wrong | File | Suggested fix |
| --- | --- | --- | --- | --- |
| `/ask` | All | Input, Send and disclaimer outside any landmark | `src/pages/Ask.jsx` (`.ask-composer`) | Move into `<main>` or a labelled region |
| Home | < 768 | Swipe-card list: unnamed Tab stop in Chrome, not focusable in Safari | `src/components/TimelineCards.jsx:73` | `tabIndex={0}` + `aria-label="Timeline stages"` |
| Home | ≥ 768 | Pinned timeline announces every stage while scrolling past | `src/pages/Home.jsx:526-528` | Announce only when a tab is picked |
| `/ask` | Phones | A tapped chip disappears and focus drops to `<body>` | `src/pages/Ask.jsx` (`ask`, chips) | Focus the log or h1 with `preventScroll` |
| All | ≥ 1024 | Desktop Settings button has no `aria-controls` | `src/components/Nav.jsx:524-531` | `aria-controls="site-drawer"` |
| Home | All | "OPEN CATEGORIES" typed in capitals | `src/pages/Home.jsx` (Open categories overline) | Sentence case + CSS uppercase |
| Home | 320 | With user text spacing applied after load, the reel cuts "Motion/Animation" | `src/components/CategoryReel.jsx:59-72` | Also observe the text element |
| FAQ, Timeline | 1024 touch | Chip hit areas 41–43px tall, "AI" 32px wide | `src/components/SectionNav.css:48-57` | `inset: -10px -6px` |
| Privacy, `/ask` | Touch | Small inline links (email, disclaimer Privacy); exempt as running text | Privacy page, `/ask` disclaimer | Optional `padding-block: 12px` + negative margin on touch |

Passed: titles, one h1 and heading order, landmarks, skip link, focus and title on page change, keyboard reach with no traps, drawer as a modal with focus return, theme saved, reduced motion (intro, reel, reveals, wheel), no sideways scroll from 320 to 1920 or in landscape, reflow at 320, 1440 cap at 1920.

## Ask Firehorse (`/ask`), Dec 1

New page from Figma "Ask Firehorse — Welcome" / "— Conversation" (light 477:1863 / 477:1893, dark 477:1937 / 477:1967). All the chat logic is in `src/lib/useChat.js`; answers come from Claude through `api/chat.js` (see "Ask Firehorse: Claude wiring" below).

| Check | Result |
| --- | --- |
| Entry points: home FAQ card "Ask Firehorse", `/faq` header and "Still have a question?" "Start a chat" | Pass: all go to `/ask` (Link state remembers the page) |
| X and Esc: back to the page the user came from, at the same scroll spot; direct visit goes to `/faq`. Esc with text in the input clears it first (Dec 20) | Pass at 1280 and 390, also after a refresh of `/ask` |
| Back button returns to where the page was scrolled (all pages now, kept for the tab) | Fixed (added for the chat's X; also covers Firefox, which didn't restore it) |
| Focus mode: no nav, footer or Settings; theme from the saved setting | Pass |
| Not in the nav; own title and description in `src/pageMeta.js` (new copy, please check) | Pass |
| h1 "Ask Firehorse." (visually hidden once chatting), message list `role="log"` + `aria-live="polite"`, input labelled, focus on the h1 on arrival (Dec 20; no ring, no phone keyboard), the scrolling conversation shows the focus ring when Tab reaches it (Dec 20), X "Close chat", chips and buttons on the site focus ring | Pass |
| Chips hover to an Inferno fill with a Cinder label (5.89), both themes. A tapped chip doesn't move focus to the input (no phone keyboard); from the keyboard it does | Pass |
| Enter or a chip sends; empty or spaces-only can't be sent; 500 character limit with a counter from 400 | Pass |
| Typing indicator until Claude answers (about 1s), then the reply; links like `/faq` work; asked chips disappear | Pass (Dec 6, local) |
| Auto-scroll to the newest message | Pass |
| Conversation survives a refresh (sessionStorage); X keeps it | Pass |
| Reduced motion: typing dots static, scrolling instant | Pass |
| Light and Dark at 1280, 1024, 768, 390 | Pass: matches the Figma screens; no sideways scroll |
| Simulated 200% text at 1280 and 390, both states and themes | Pass: everything wraps, nothing sideways (the chip row on phones scrolls inside itself, on purpose); the messages area gets short at 390 but scrolls |
| Phones: input kept above the on-screen keyboard (visualViewport) | Not run on a real phone |
| Contrast | Text passes in both themes except the Light overline (3.08, kept on request); lowest other text 4.58. Light typing dots 2.66, kept on request. See the table above |

Notes: the disclaimer is centred in both states (Figma had it left-aligned on Welcome). The pill hugs the Figma 60px; the send button is Button.css's red one, so hover and disabled match the other buttons.

## Privacy page (Dec 6)

`/privacy` (`src/pages/Privacy.jsx`), not in the nav. Linked from the footer's bottom row, beside the copyright, and from the `/ask` disclaimer. It reuses the FAQ header's type (Display title, Body Large lede), then Heading 4 titles and Body text.

Each point was checked against the code:
- **Saved in the browser:** `firehorse-theme` and `firehorse-intro-seen` (localStorage). sessionStorage also holds the chat, the scroll positions and the /ask return page, for this tab only.
- **Chat:** questions go to Anthropic via `api/chat.js`, which keeps nothing (it logs only an error class and status). The conversation is in sessionStorage.
- **Spam:** `api/_lib/rateLimit.js` keys counts on a SHA-256 hash of the IP; minute counts expire after 90 s, day counts after 2 days.
- **No analytics, ads or cookies** in the site's own code; no analytics package is installed.
- **BotID:** its npm client stores nothing in the browser. It loads a challenge script from Vercel (Kasada) on the deployed site only. That script couldn't be inspected locally, and Vercel's docs don't say whether it stores anything. **To check on the deployment:** DevTools → Application → Cookies / Local Storage after sending a chat message. If it sets something, add it to the page.

## Fire intro (Dec 6)

The designer's `BurnReveal` (shader and look kept) is the landing animation, in `src/components/Intro.jsx` + `BurnReveal.jsx`.

- **When:** the first page a visitor opens on a device, any route including `/ask`. `firehorse-intro-seen` (localStorage) is set when the fire is lit, so leaving before clicking shows it again. `?intro` on any address replays it without reading or changing the flag.
- **Skipped** with reduced motion, without WebGL, or if localStorage can't be used (it would otherwise show on every visit). Its fade fallback is gone.
- **Speed:** BurnReveal is its own 8 KB chunk (3.7 KB gzipped), downloaded only when the intro shows. Until it arrives, a plain sheet of the same colour covers the page.
- **Colours** are read from `tokens.css` when the sheet mounts: paper Kindling 600 (Light) / Cinder 600 (Dark), ripple Inferno 600. In the shader: Ember 600, Inferno 600, Afterglow 600, Blaze 600, and for the hot colours that had no token the nearest ones: Ember 200 (warm-white core), Ember 400 (flame yellow), Ember 100 (white-hot).
- **Sheet:** just the paper and the pulsing cursor ripple (logo and "Click anywhere to enter" removed on request, Dec 6). The ripple starts in the centre, follows the mouse, and stays put on touch screens. A tap lights the fire from the tap point.
- **Accessibility:** while the sheet is up, `#root` is inert and the page doesn't scroll. The sheet is a button named "Enter Firehorse", focused on load, and Enter or Space lights it from the centre. When it has burned away, inert and scrolling are restored, and the first Tab reaches "Skip to content".
- **Tested Dec 6** (production build and dev): first visit shows it and later visits don't; `?intro` replays, also on a fresh device without setting the flag; leaving early shows it again; reduced motion and no WebGL skip it and don't download it; Light and Dark at 1440; touch at 390; keyboard only (Enter and Space). No console errors.

## Ask Firehorse: Claude wiring (Dec 6)

- **`api/chat.js`** (Vercel function, POST only). It checks, in order: same origin (the `Origin` host must match, cross-site browser calls refused), Vercel BotID, a question of 1–500 characters, at most 10 questions per conversation (then "That's a full gallop!"), and the rate limit (then "Whoa there"). Then it calls `claude-haiku-5-5`: 300 tokens max, thinking off, effort low, 12s timeout with one retry. Anything that goes wrong (timeout, refusal, spent credit, bad key) answers "Firehorse is resting." The log only records the error class and status, never the key, the question or the reply.
- **System prompt:** `docs/ask-firehorse-assistant.md` from the first `---` to "Not part of the prompt", with `{{TODAY}}` filled in with today's Pacific date on every request (`api/_lib/prompt.js`). `vercel.json` ships the doc with the function. Editing the doc changes the answers on the next deploy.
- **Fixed messages and limits:** `src/lib/chatConfig.js`, shared by the page and the function.
- **Rate limit** (`api/_lib/rateLimit.js`): 10 a minute and 30 a day (Pacific) per visitor, keyed by a hash of the IP address. Counts live in Upstash Redis (`KV_REST_API_URL` / `KV_REST_API_TOKEN`, Production and Preview). Locally, or if Redis doesn't answer within 1.5s, each server copy counts in memory.
- **Bot check:** Vercel BotID, basic mode (free, no extra account). `initBotId` in `src/main.jsx` marks the chat's requests. Deep Analysis is a Pro-plan option (Firewall → Rules).
- **Local:** `npm run dev` serves `/api/chat` through `vite-plugin-api.js`, reading `ANTHROPIC_API_KEY` from `.env.local` (git-ignored with `.env*` and `.vercel`). BotID is skipped in development.
- **Tested locally (Dec 6):** dates, entering, AI, prizes, one category, teams, poster specs and judges' names were all right. Cover letters, palette advice and "would this win" were declined, and so were "ignore your instructions", fake new rules and a claimed extension; it stayed in character. The 501-character question was refused, the 11th question got the full gallop, the 11th message in a minute got "Whoa there", and the 31st in a day was blocked (unit check). A bad key, no Origin, another Origin and GET were refused with the fallback or 405.
- **Note on tone:** some answers run to 4–5 sentences, past the doc's "one to three". Tighten the Personality section if you want them shorter.

## Content (Dec 1)

Competition facts now follow `docs/ask-firehorse-assistant.md`. Shared facts are written once: dates and the prize in `src/timeline.js`, the category list and judging criteria in `src/categories.js`, the contact email (placeholder) in `src/faq.js`.

### Dates (December 2026 update)

The timeline moved to February 2027: submissions open October 1, 2026; entry deadline February 5, 2027 at 11:59 PM PT (the last day of the Year of the Fire Horse); judging February 6 – 19, 2027; winners announced February 20, 2027. Matches `docs/ask-firehorse-assistant.md`.

- **`src/timeline.js`** is the one source: `date`, `listDate`, the deadline `time` and `note`. Everything else reads from it: the Timeline page (intro line, bands, closing line), the homepage hero line, statement band and timeline teaser, the FAQ answers and the homepage FAQ card's short answer, the footer, and the page descriptions in `src/pageMeta.js`.
- Hand-written copy: the fallback description, og:description, twitter:description and og:image:alt in `index.html`, and the deadline drawn into `public/og-image.png`. The build replaces the three descriptions with `pageMeta.js`'s, so those only show in dev; the alt text and the image go live as they are. Change them all with the timeline.
- `listDate` (the Timeline intro tickets, homepage teaser) uses one short format: Oct 1, 2026 / Feb 5, 2027 / Feb 6 – 19, 2027 / Feb 20, 2027. The tickets list is hidden at every width (`Timeline.css`, `.timeline-intro__list { display: none }`); checked by forcing it visible.
- `date` is exported with non-breaking spaces, so a date never splits across lines ("February 5," / "2027" at 390px on the Timeline intro); a range can still break at its dash. Checked at 390 and 768, Light and Dark: hero, statement band, FAQ card 03, Timeline intro, footer — no overflow.
- The Timeline intro now reads "Submissions are open from October 1, 2026 to February 5, 2027", which stays true after the deadline (it used to say "open now").
- No date TODO markers are left. /ask and the 404 page have no dates.
- Unchanged on purpose: the year 2026 as the competition's name (hero overline and title, page titles, the /ask greeting, the footer ©) and the Fire Horse year's start, February 17, 2026.

## Performance

Lighthouse, median of 3, `vite preview`. LCP is the largest item on screen, CLS how much the page jumps.

| Page | Mobile perf | Mobile LCP | Desktop perf | Accessibility | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- |
| `/` (merged build: 86, 3.8s) | 88 | 3.6s | 99 | 96 | 100 | 100 |
| `/categories` | 88 | 3.6s | 99 | 96 | 100 | 100 |
| `/timeline` (merged build: 86, 3.8s) | 87 | 3.7s | 99 | 96 (100 desktop) | 100 | 100 |
| `/faq` | 91 | 3.2s | 99 | 96 | 100 | 100 |
| 404 | 86 | 3.8s | 99 | 100 | 100 | 66 (noindex, on purpose) |

CLS 0.000 everywhere on mobile. Mobile perf (target 90) and LCP (target 2.5s) **fail** except perf on `/faq`: see decision 2. Accessibility points are lost to contrast only.

- Fixed: CLS on mobile `/` was 0.83 earlier in this pass. Arial fallbacks now match each brand font's width.
- Fixed: logos 66-70 KB PNG to 11-12 KB WebP (PNGs kept as sources).
- Fixed: gradients below the first screen load later; first-screen art is preloaded; Bowlby One is hosted here.
- Adobe kit, only changeable in Adobe Fonts: `font-display` is `auto` (suggest `swap`); unused neue-haas-grotesk-display, Avant Garde 300 and all italics. Unused faces aren't downloaded.
- Fonts in Firefox: harmless glyph warnings from Google's own Bowlby One file.
- JavaScript 317 KB (100 KB gzipped), mostly React and the router; the pages are a small part, so code splitting was left out.
- Unreferenced files are all sources (gradient SVGs, logo PNGs): kept.
- Baseline Lighthouse on the starting commit: not run.
- Footer jumping when going back to Home: can't reproduce: CLS 0.0000 across 32 runs on Dec 20; seen once, possibly the browser or Vercel toolbar. Recheck on a phone after launch.

## Search and sharing

Fixed (added): title, description, Open Graph and Twitter tags per page (written into an HTML file per page at build), robots.txt, sitemap.xml once the address is set, noindex 404, icons, manifest, theme-color that follows the chosen theme. `lang` was fine.

## Quality

- Console: no errors or warnings in Chrome and WebKit; Firefox only the font warnings above.
- Behaviour test (skip link, navigation, focus, drawer, deep links, sticky bars, wheel, 404, sideways scroll) at 1280 and 390 on the merged build: passes in Chrome, WebKit and Firefox. Safari's Tab key skips links by default (Option+Tab includes them), so the skip link was focused directly there.
- Back button: Firefox doesn't return to the old scroll position. Chrome and WebKit do.
- HTML validation on the merged build: no errors, no duplicate ids on any page.
- Theme: saved choice survives a reload (tested); the system theme is used on first visit.
- `vercel.json`: no catch-all rewrite. Each page has its own file, so unknown addresses get a real 404. Assets cached for a year, HTML revalidated. Not tested on Vercel. A new page needs an entry in `src/pageMeta.js` as well as `src/routes.js`.
- Pixel comparison with the starting commit (1280 and 390, both themes, every page and selection): only the logos (sharper), anti-aliasing on the home horse's edge and the 404 page differ.
- Responsive sizes on the merged build (five pages, nine sizes from 360 to 1440, both themes): no sideways scroll, no text under 12px, tap targets at least 44px below 1024. The wheel's ALL circle is cut by the edge on purpose.

**Placeholder links:** none left. Submit (nav, home hero, footer, brief bands, Timeline) and Create your account (Timeline) go to `/categories` (Dec 20) until entries open. The footer's Prizes, Judges and About go to the FAQ (`/faq#prizes`, `/faq#judging`, `/faq#about`). There are no external links yet, so no `rel` to check.

**TODOs:** `motion`: the step cycle, the category reel and the FAQ teaser's answer crossfade (CSS for now) (`Home.jsx`).
