/**
 * FAQ content — Figma "FAQ Page" (light 262:4326, dark 322:9511).
 * One entry per topic, in page order. `id` is also the #anchor on the FAQ page; a question can
 * have its own `id` too, to be linked to directly (the footer's Prizes link).
 * `shortAnswer` is the one-line version for the homepage teaser card; the FAQ page shows `answer`.
 * Facts follow docs/ask-firehorse-assistant.md. Dates, the prize, the category list and the
 * judging criteria come from timeline.js and categories.js, so they're written once.
 */
import { categoryList, judgingCriteria } from './categories.js'
import { getStage, prize } from './timeline.js'

const open = getStage('open')
const deadline = getStage('deadline')
const winners = getStage('winners')

// Placeholder until the Contact us page exists.
export const CONTACT_EMAIL = 'firehorse@example.com'

export const faqTopics = [
  {
    id: 'entering',
    name: 'Entering',
    items: [
      {
        question: 'Who can enter?',
        answer: 'Designers anywhere in the world. Students, freelancers and studio designers are all welcome.',
        shortAnswer: 'Anyone, anywhere. Students, freelancers and studio designers are all welcome.',
      },
      {
        question: 'How many categories can I enter?',
        answer: 'One. Each person sends one entry, in one category, so pick the one that fits your work best.',
        shortAnswer: 'One. Pick the category that fits your work best.',
      },
      {
        question: 'Is there an entry fee?',
        answer: 'No. Firehorse is free to enter and open to designers everywhere.',
        shortAnswer: 'No. Firehorse is free to enter.',
      },
      {
        question: 'Can I enter as a team?',
        answer: 'No. Entries are from individuals only, so no team or group entries.',
      },
      {
        question: 'Is there an age limit?',
        answer: 'No. There’s no age limit.',
      },
      {
        question: 'Can I enter work I’ve already published?',
        answer: 'No. Entries must be new work that hasn’t been published before.',
      },
      {
        question: 'How do I enter?',
        answer:
          'Create an account, choose a category and read its brief. Then make the work and upload your final files with a short process note before the deadline.',
      },
      {
        question: 'Can I edit my entry after submitting it?',
        answer: 'No. Entries can’t be edited once they’re submitted, so check your files before you send them.',
      },
      {
        question: 'Who owns my work?',
        answer:
          'You do. Designers keep ownership of their work. By entering, they give Firehorse permission to display their entry on the site and in promotion of the competition, always credited to them.',
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    items: [
      {
        question: 'Is AI allowed?',
        answer: 'Yes. AI is welcome as a tool, but it isn’t required. This isn’t an AI art competition.',
        shortAnswer: 'Yes, as a tool. It isn’t required.',
      },
      {
        question: 'Do I have to say how I used AI?',
        answer: 'Each entry includes a short process note, including any AI tools you used.',
      },
      {
        question: 'Does using AI affect judging?',
        answer: 'No. AI use is neither rewarded nor penalized.',
      },
    ],
  },
  {
    id: 'dates',
    name: 'Dates',
    items: [
      {
        question: 'When do submissions open and close?',
        answer: `Submissions open ${open.date} and close ${deadline.date} at ${deadline.time}, ${deadline.note}.`,
        shortAnswer: `${open.date} to ${deadline.date}.`,
      },
      {
        question: 'When are winners announced?',
        answer: `${winners.date}. Every entrant gets their results by email.`,
      },
    ],
  },
  {
    id: 'categories',
    name: 'Categories',
    items: [
      {
        question: 'What are the categories?',
        answer: `${categoryList}.`,
      },
    ],
  },
  {
    id: 'judging',
    name: 'Judging',
    items: [
      {
        question: 'Who judges the entries?',
        answer: 'A panel of volunteer senior designers. Their names haven’t been announced yet.',
      },
      {
        question: 'How are entries judged?',
        answer: `On ${judgingCriteria}. It’s the same for all five categories.`,
      },
      {
        id: 'prizes',
        question: 'What do winners get?',
        answer: `The winner in each category gets ${prize}.`,
      },
      {
        question: 'How is the prize money paid?',
        answer: 'By check, sent in the mail.',
      },
    ],
  },
  {
    id: 'about',
    name: 'About',
    items: [
      {
        question: 'Why the Fire Horse?',
        answer:
          '2026 is the Year of the Fire Horse, which comes around once every sixty years. The current one began February 17, 2026.',
      },
      {
        question: 'How can I contact Firehorse?',
        answer: `Email ${CONTACT_EMAIL}.`,
      },
    ],
  },
]

/** Homepage "Questions?" teaser: these questions, in this order (each has a `shortAnswer`). */
const HOME_QUESTIONS = [
  'Who can enter?',
  'Is AI allowed?',
  'When do submissions open and close?',
  'How many categories can I enter?',
  'Is there an entry fee?',
]

const allItems = faqTopics.flatMap((topic) => topic.items)

export const homeFaqItems = HOME_QUESTIONS.map((question) =>
  allItems.find((item) => item.question === question),
)
