import { CONTACT_EMAIL } from '../faq.js'
import './Privacy.css'

/**
 * Privacy page: what the site does with visitors' data today. Keep it in step with the code:
 * - theme: src/theme.js (localStorage `firehorse-theme`); intro: components/Intro.jsx
 *   (localStorage `firehorse-intro-seen`)
 * - chat: lib/useChat.js (sessionStorage, this tab only), api/chat.js (Anthropic, nothing kept)
 * - spam: api/_lib/rateLimit.js (hashed IP, day counts expire after 2 days), Vercel BotID
 */
export default function Privacy() {
  return (
    <div className="privacy">
      <header className="privacy-header">
        <h1 className="privacy-header__title">Privacy.</h1>
        <p className="privacy-header__lede">
          The short version: we keep as little as we can. Here’s everything this site does with your data.
        </p>
      </header>

      <div className="privacy-body">
        <section className="privacy-section" aria-labelledby="privacy-browser">
          <h2 id="privacy-browser" className="privacy-section__title">Saved in your browser</h2>
          <p className="privacy-section__text">
            Your theme choice (light or dark) and whether you’ve seen the fire intro are saved in your browser, so
            the site remembers them next time. They never leave your device.
          </p>
        </section>

        <section className="privacy-section" aria-labelledby="privacy-chat">
          <h2 id="privacy-chat" className="privacy-section__title">Ask Firehorse</h2>
          <p className="privacy-section__text">
            Your questions are sent to Anthropic’s Claude API, which writes the answers. We don’t keep them. The
            conversation stays in your browser tab and disappears when you close it. Please don’t share personal
            details in the chat.
          </p>
        </section>

        <section className="privacy-section" aria-labelledby="privacy-spam">
          <h2 id="privacy-spam" className="privacy-section__title">Keeping out spam</h2>
          <p className="privacy-section__text">
            To stop spam, the chat counts how many messages each visitor sends, using a scrambled (hashed) version of
            your IP address. Your real IP address isn’t stored, and the counts are deleted within 2 days. When you
            send a message, an invisible check from our host, Vercel (BotID), also runs in your browser to tell
            people from bots.
          </p>
        </section>

        <section className="privacy-section" aria-labelledby="privacy-tracking">
          <h2 id="privacy-tracking" className="privacy-section__title">No tracking</h2>
          <p className="privacy-section__text">No analytics, no ads, no tracking cookies.</p>
        </section>

        <section className="privacy-section" aria-labelledby="privacy-questions">
          <h2 id="privacy-questions" className="privacy-section__title">Questions?</h2>
          <p className="privacy-section__text">
            Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
          </p>
        </section>
      </div>
    </div>
  )
}
