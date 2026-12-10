import { useDeferredValue, useRef, useState } from 'react'
import BriefBand from '../components/BriefBand.jsx'
import CategoryPicker from '../components/CategoryPicker.jsx'
import { allCategories, categories, getCategory } from '../categories.js'
import { useReveal } from '../lib/useReveal.js'
import './Categories.css'

export default function Categories() {
  // A category id from src/categories.js, 'all', or null before anything is picked (the page
  // then shows all five, while the wheel idles). ?category= is a dev aid for deep links.
  const [selected, setSelected] = useState(() => new URLSearchParams(window.location.search).get('category'))

  // The briefs follow a moment behind the picker (a deferred value), so building them never
  // holds up the start of the wheel's spin.
  const briefs = useDeferredValue(selected)
  const current = getCategory(briefs) ?? allCategories
  const isAll = current.id === allCategories.id
  const shown = isAll ? categories : [current]

  const pageRef = useRef(null)
  useReveal(pageRef)

  return (
    <div ref={pageRef} className="categories">
      <CategoryPicker selected={getCategory(selected) ? selected : null} onSelect={setSelected} />
      <div id="briefs">
        {shown.map((category) => (
          <BriefBand
            key={category.id}
            category={category}
            // Figma's "Show gradient" setting: only the Web App band, only on the All view.
            showGradient={isAll && category.id === 'web-app'}
          />
        ))}
      </div>
    </div>
  )
}
