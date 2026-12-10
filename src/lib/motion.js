import { gsap } from 'gsap'
import { CustomEase } from 'gsap/CustomEase'

gsap.registerPlugin(CustomEase)

/**
 * The motion tokens (src/styles/tokens.css) for GSAP, read from the page so CSS and GSAP never
 * drift apart: duration('--motion-base') in seconds, ease('--ease-out') as a GSAP ease.
 */

/** A motion token's raw CSS value. */
export const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

export function duration(name) {
  const value = token(name)
  return value.endsWith('ms') ? parseFloat(value) / 1000 : parseFloat(value)
}

// CSS's keyword easings as cubic-bezier control points.
const KEYWORDS = {
  ease: [0.25, 0.1, 0.25, 1],
  linear: [0, 0, 1, 1],
  'ease-in': [0.42, 0, 1, 1],
  'ease-out': [0, 0, 0.58, 1],
  'ease-in-out': [0.42, 0, 0.58, 1],
}

const eases = new Map()

export function ease(name) {
  const value = token(name)
  if (!eases.has(value)) {
    const points = KEYWORDS[value] ?? value.match(/-?[\d.]+/g).map(Number)
    const [x1, y1, x2, y2] = points
    eases.set(value, CustomEase.create(`token${eases.size}`, `M0,0 C${x1},${y1} ${x2},${y2} 1,1`))
  }
  return eases.get(value)
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
