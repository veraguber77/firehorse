import { useLayoutEffect, useRef, useState } from 'react'
import './GradientArt.css'
import { useNearScreen } from '../lib/useNearScreen.js'

/**
 * The picture inside a gradient layer. The Figma SVGs (kept next to each .webp in src/assets)
 * stack five blurs and two noise filters, which is slow to draw while scrolling. So the colours
 * are baked to a half-size WebP without grain, and the grain is one shared tile on top.
 * After changing a gradient SVG, its .webp has to be baked again.
 *
 * `inset` is how far the art runs past its layer: [top, right, bottom, left] in %.
 * `lazy`, for sections below the first screen, downloads it after everything on that screen,
 * and fades it in once it has loaded (GradientArt.css). Art that's already loaded or cached when
 * it's added shows at once, with no fade.
 */
// Art that arrives within this many ms (from the cache, in practice) shows at once, unfaded.
const QUICK = 100

export default function GradientArt({ src, inset, lazy = false }) {
  const [top, right, bottom, left] = inset
  const ref = useRef(null)
  const ready = useNearScreen(ref, lazy)
  const imgRef = useRef(null)
  // 'shown': no fade needed. 'waiting': hidden until it loads. 'loaded': fading in.
  const [fade, setFade] = useState('shown')
  useLayoutEffect(() => {
    const img = imgRef.current
    if (!lazy || !img) return
    if (img.complete && img.naturalWidth > 0) return
    setFade('waiting')
    const start = performance.now()
    // Faded in once decoded, so the fade never starts on an empty layer; shown even if it
    // fails, so a broken image never leaves a hidden layer behind.
    let live = true
    const show = () => {
      img
        .decode()
        .catch(() => {})
        .then(() => {
          if (!live) return
          setFade(performance.now() - start < QUICK ? 'shown' : 'loaded')
        })
    }
    img.addEventListener('load', show, { once: true })
    img.addEventListener('error', show, { once: true })
    return () => {
      live = false
      img.removeEventListener('load', show)
      img.removeEventListener('error', show)
    }
  }, [lazy, ready])
  return (
    <span
      ref={ref}
      className="gradient-art"
      data-fade={fade}
      style={{
        top: `-${top}%`,
        left: `-${left}%`,
        width: `${100 + left + right}%`,
        height: `${100 + top + bottom}%`,
        '--art': ready ? `url("${src}")` : undefined,
      }}
    >
      {ready && (
        <>
          <img ref={imgRef} src={src} alt="" decoding="async" fetchPriority={lazy ? 'auto' : 'high'} />
          <span className="gradient-art__grain" />
        </>
      )}
    </span>
  )
}
