import { judgingCriteria } from './categories.js'

/**
 * Shared competition timeline — the single source for the four stages.
 * Used by the Timeline page and the homepage timeline teaser.
 *
 *   name       stage name, sentence case (pages uppercase or capitalise it in CSS)
 *   listDate   short date for the intro step list
 *   date       date line on the stage band
 *   title      stage band headline
 *   body       stage band copy
 *   cta        optional button on the stage band
 *   starts     the first day of the stage, YYYY-MM-DD in Pacific time (getCurrentStage)
 *   color      the stage's colour: band background, intro ticket and homepage marker
 *   buttonColor the <Button> colour that matches `color` (homepage teaser button)
 *   ink        'dark' or 'cream': which text colour reads on `color`
 *   time       deadline only: the closing time
 *   note       deadline only: why that day (FAQ answer and the stage band)
 *
 * Every date on the site comes from here (homepage, FAQ, footer, page descriptions); the one
 * exception is the index.html fallback, see docs/site-audit.md under "Dates". Facts follow
 * docs/ask-firehorse-assistant.md.
 */
/** What each category winner gets (FAQ and the Winners stage). */
export const prize =
  '$1,000 and a featured page on the Firehorse site until the next zodiac year, plus a feature on our social channels'

const DEADLINE_TIME = '11:59 PM PT'
const DEADLINE_NOTE = 'the last day of the Year of the Fire Horse'

// A date never breaks across lines ("February 5," / "2027"); a range may break at its dash.
const keepTogether = (text) => text.replace(/(?<!–) (?!–)/g, ' ')

const stageList = [
  {
    id: 'open',
    name: 'Submissions open',
    listDate: 'Oct 1, 2026',
    starts: '2026-10-01',
    date: 'October 1, 2026',
    title: 'Start making',
    body: 'The competition opens to designers worldwide. Create an account, choose a category, read its brief and start making.',
    cta: { label: 'Create your account', href: '#create-account' },
    color: 'var(--color-inferno-600)',
    buttonColor: 'red',
    ink: 'dark',
  },
  {
    id: 'deadline',
    name: 'Entry deadline',
    listDate: 'Feb 5, 2027',
    starts: '2027-02-05',
    date: 'February 5, 2027',
    title: 'Last day to enter',
    time: DEADLINE_TIME,
    note: DEADLINE_NOTE,
    body: `It’s ${DEADLINE_NOTE}. Upload your final files by ${DEADLINE_TIME}, with a short note on your process and any AI tools you used. After the deadline, entries are locked and handed to the judges.`,
    cta: { label: 'Submit an Entry', href: '#submit' },
    color: 'var(--color-ember-600)',
    buttonColor: 'orange',
    ink: 'dark',
  },
  {
    id: 'judging',
    name: 'Judging period',
    listDate: 'Feb 6 – 19, 2027',
    starts: '2027-02-06',
    date: 'February 6 – 19, 2027',
    title: 'The judges review',
    body: `A panel of volunteer senior designers reviews every entry in all five categories, looking at ${judgingCriteria}. AI use is neither rewarded nor penalized.`,
    color: 'var(--color-blaze-600)',
    buttonColor: 'lightBlue',
    ink: 'dark',
  },
  {
    id: 'winners',
    name: 'Winners announced',
    listDate: 'Feb 20, 2027',
    starts: '2027-02-20',
    date: 'February 20, 2027',
    title: 'Winners revealed',
    body: `The winner in each category gets ${prize}. Every entrant gets their results by email.`,
    color: 'var(--color-afterglow-600)',
    buttonColor: 'darkBlue',
    ink: 'cream',
  },
]

export const stages = stageList.map((stage) => ({ ...stage, date: keepTogether(stage.date) }))

/** A stage by id: 'open' | 'deadline' | 'judging' | 'winners'. */
export const getStage = (id) => stages.find((stage) => stage.id === id)

// Today's date in Pacific time, as YYYY-MM-DD: the deadline is 11:59 PM PT, so the stages turn
// over at midnight there, wherever the visitor is.
const pacificDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Los_Angeles',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

/**
 * The stage under way on a given moment (default: now): the last one that has started, in
 * Pacific time. Before submissions open that's still Submissions open; from February 20 on,
 * Winners announced.
 */
export function getCurrentStage(now = new Date()) {
  const parts = Object.fromEntries(pacificDate.formatToParts(now).map(({ type, value }) => [type, value]))
  const today = `${parts.year}-${parts.month}-${parts.day}`
  return stages.findLast((stage) => stage.starts <= today) ?? stages[0]
}
