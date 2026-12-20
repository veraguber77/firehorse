import './BriefBand.css'
import { categoryVars } from '../categories.js'
import gradient from '../assets/brief/gradient.webp'
import Button from './Button.jsx'
import GradientArt from './GradientArt.jsx'

/**
 * "Submit to {category}" under each brief. Hidden until entries can be submitted: on this page
 * it could only link back to the Categories page itself. Set to true to bring it back (its styles
 * are still in BriefBand.css), and point it at the real submit address.
 */
const SHOW_SUBMIT_BUTTON = false

/**
 * Category brief band — Figma "Categories / Brief band" (262:4488, dark 322:10265).
 * `showGradient` adds the Figma gradient background (used for Web App on the All view).
 */
export default function BriefBand({ category, showGradient = false }) {
  const name = category.briefName ?? category.name
  const titleId = `brief-${category.id}-title`

  return (
    <section
      id={`brief-${category.id}`}
      className="brief"
      data-category={category.id}
      data-ink={category.ink}
      style={categoryVars(category)}
      aria-labelledby={titleId}
    >
      {showGradient && (
        <div className="brief__gradient" aria-hidden="true" data-reveal data-reveal-fade>
          <GradientArt src={gradient} inset={[6.86, 3.8, 7.21, 5.33]} lazy />
        </div>
      )}

      <div className="brief__index" aria-hidden="true">
        {category.index}
      </div>

      <div className="brief__body">
        <h2 id={titleId} className="brief__title" data-reveal>
          {name}
        </h2>
        <p className="brief__tagline" data-reveal>{category.tagline}</p>

        <ol className="brief__requirements">
          {category.requirements.map((requirement, index) => (
            <li key={requirement.label} className="brief__row" data-reveal data-reveal-stagger>
              <span className="brief__row-number" aria-hidden="true">
                {index + 1}
              </span>
              <div className="brief__row-text">
                <h3 className="brief__row-label">{requirement.label}</h3>
                <p className="brief__row-detail">{requirement.text}</p>
              </div>
            </li>
          ))}
        </ol>

        {SHOW_SUBMIT_BUTTON && (
          <div className="brief__actions" data-reveal>
            {/* Figma: Cinder button on every band, cream (white, black label) on the black Motion band. */}
            <Button className="brief__button" color={category.id === 'motion' ? 'cream' : 'cinder'} to="/categories">
              Submit to {name}
            </Button>
          </div>
        )}
      </div>

      <div className="brief__rule" aria-hidden="true" />
    </section>
  )
}
