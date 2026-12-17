import Button from '../components/Button.jsx'
import Gradient from '../components/Gradient.jsx'
import SectionNav from '../components/SectionNav.jsx'
import { faqTopics } from '../faq.js'
import { useCurrentSection } from '../lib/useCurrentSection.js'
import gradientHeader from '../assets/faq/gradient.webp'
import './Faq.css'

// A topic becomes current once its top is this close to where an index link lands it
// (its scroll-margin in Faq.css, which is larger below 1024px, under the chip bar).
const CURRENT_REACH = 64

const topicIds = faqTopics.map((topic) => topic.id)
const landingLine = (topic) => parseFloat(getComputedStyle(topic).scrollMarginTop) + CURRENT_REACH

/** FAQ page — Figma "FAQ Page" (light 262:4326, dark 322:9511). */
export default function Faq() {
  // The topic being read; the topic nav highlights it.
  const currentId = useCurrentSection(topicIds, landingLine)

  return (
    <div className="faq">
      <header className="faq-header">
        <Gradient
          src={gradientHeader}
          frame={[1280, 613]}
          x={851.39}
          y={506.43}
          width={1781.383}
          height={1385.513}
          rotate={-136.22}
          inset={[6.86, 3.8, 7.21, 5.33]}
        />
        <h1 className="faq-header__title">Everything people ask us.</h1>
        <div className="faq-header__intro">
          <p className="faq-header__lede">
            Read the questions other designers have asked. Still wondering about something? Start a chat with the
            Firehorse assistant.
          </p>
          <Button color="red" className="faq-header__button" to="/ask" state={{ from: '/faq' }}>
            Start a chat
          </Button>
        </div>
      </header>

      <div className="faq-body">
        {/* The index sticks within this row only, so it stops above the closing block. */}
        <div className="faq-topics">
          <SectionNav
            className="faq-index"
            label="FAQ topics"
            items={faqTopics}
            hrefFor={(id) => `#${id}`}
            currentId={currentId}
            style={{ '--faq-index-count': faqTopics.length }} // to centre it (Faq.css)
          />

          <div className="faq-transcript">
            {faqTopics.map(({ id, name, items }) => (
              <section
                key={id}
                id={id}
                className="faq-topic"
                aria-labelledby={`${id}-title`}
              >
                <h2 id={`${id}-title`} className="faq-topic__title">
                  <span className="faq-topic__title-text">{name}</span>
                </h2>
                {items.map(({ id: questionId, question, answer }) => (
                  <div key={question} id={questionId} className="faq-exchange">
                    <div className="faq-message faq-message--you">
                      <p className="faq-message__from">You</p>
                      <h3 className="faq-message__bubble">{question}</h3>
                    </div>
                    <div className="faq-message">
                      <p className="faq-message__from">Firehorse</p>
                      <p className="faq-message__bubble">{answer}</p>
                    </div>
                  </div>
                ))}
              </section>
            ))}
          </div>
        </div>

        <section className="faq-closing" aria-labelledby="faq-closing-title">
          <div className="faq-closing__text">
            <h2 id="faq-closing-title" className="faq-closing__title">
              <span className="faq-closing__title-text">Still have a question?</span>
            </h2>
            <p className="faq-closing__note">
              Chat with the Firehorse assistant. It answers from the competition rules and FAQ, and only talks
              Firehorse.
            </p>
          </div>
          <Button color="cinder" className="faq-closing__button" to="/ask" state={{ from: '/faq' }}>
            Start a chat
          </Button>
        </section>
      </div>
    </div>
  )
}
