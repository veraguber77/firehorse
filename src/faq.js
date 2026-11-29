/**
 * FAQ content — Figma "FAQ Page" (light 262:4326, dark 322:9511).
 * One entry per topic, in page order. `id` is also the #anchor on the FAQ page.
 * `shortAnswer` is the one-line version for the homepage teaser card; the FAQ page shows `answer`.
 */
export const faqTopics = [
  {
    id: 'entering',
    name: 'Entering',
    items: [
      {
        question: 'Who can enter?',
        answer: 'Anyone, anywhere. Students, freelancers and studio designers are all welcome.',
        shortAnswer: 'The competition is open to designers worldwide.',
      },
      {
        question: 'How many categories can I enter?',
        answer: 'Choose from five categories. You can enter one, so pick the one that fits your work best.',
        shortAnswer: 'One. Pick the category that fits your work best.',
      },
      {
        question: 'Is there an entry fee?',
        answer: 'No. Firehorse is free to enter and open to designers everywhere.',
        shortAnswer: 'No. Firehorse is free to enter.',
      },
    ],
  },
  {
    id: 'ai',
    name: 'AI',
    items: [
      {
        question: 'Is AI allowed?',
        answer: "Yes. AI is welcome as a tool, but it isn't required. This isn't an AI art competition.",
        shortAnswer: "Yes, as a tool. It isn't required.",
      },
      {
        question: 'Do I have to say how I used AI?',
        answer: 'Each entry includes a short process note, including any AI tools you used.',
      },
    ],
  },
  {
    id: 'dates',
    name: 'Dates',
    items: [
      {
        question: 'When do submissions open and close?',
        answer: 'Submissions open October 1, 2026 and close November 14, 2026 at 11:59 PM PT.',
        shortAnswer: 'October 1 to November 14, 2026.',
      },
      {
        question: 'When are winners announced?',
        answer: 'December 5th. Every entrant gets their results by email.',
      },
    ],
  },
  {
    id: 'categories',
    name: 'Categories',
    items: [
      {
        question: 'What are the categories?',
        answer: 'Poster, Web App, Mobile App, Illustration, and Motion/Animation.',
      },
    ],
  },
  {
    id: 'judging',
    name: 'Judging',
    items: [
      { question: 'Who judges the entries?', answer: 'A panel of volunteer senior designers.' },
      {
        question: 'What do winners get?',
        answer:
          '$1,000 and a featured page on the Firehorse site until the next zodiac year, plus a feature on our social channels.',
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
