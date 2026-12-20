import { useEffect, useRef, useState } from 'react'

/**
 * BurnReveal (the designer's): a full-screen sheet of paper over the site until the visitor clicks. A fire
 * then starts where they clicked and burns outward with a ragged, glowing ember edge that reveals
 * the page underneath.
 *
 * Only src/components/Intro.jsx uses it, and loads it only when the intro will show (first visit,
 * motion allowed, WebGL available), so it doesn't need a fallback of its own.
 *
 * Props:
 *   paper       the sheet's colour, a token name such as 'cinder-600' (from src/styles/tokens.css)
 *   duration    ms from ignition until the sheet is gone and the page scrolls (default 4500;
 *               the burn's own pace is BURN_PACE_MS)
 *   onIgnite    called when the fire starts
 *   onDone      called once the sheet has burned away
 *   label       accessible name of the sheet (it's a button)
 *   children    shown on the sheet before ignition (fades out on ignition)
 *
 * Every colour is read from the tokens on <html> when the sheet mounts, so the shader and the
 * cursor ripple use the exact brand values.
 */

/** A token from tokens.css, such as 'inferno-600', as the hex string the page uses. */
const token = (name) => getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`).trim()

function rgb(hex) {
  const value = parseInt(hex.replace('#', ''), 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255].map((channel) => channel / 255)
}

const vec3 = (name) => `vec3(${rgb(token(name)).map((channel) => channel.toFixed(4)).join(', ')})`

const VERT = `
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`

const frag = () => `
precision highp float;
uniform vec2  uRes;
uniform vec2  uOrigin;
uniform float uRadius;
uniform float uTime;
uniform vec3  uPaper;

// Fire Horse palette, from tokens.css
const vec3 HOT       = ${vec3('ember-200')}; // warm white core
const vec3 EMBER     = ${vec3('ember-600')};
const vec3 INFERNO   = ${vec3('inferno-600')};
const vec3 AFTERGLOW = ${vec3('afterglow-600')};
const vec3 BLAZE     = ${vec3('blaze-600')};
const vec3 FLAME     = ${vec3('ember-400')}; // flame yellow
const vec3 WHITEHOT  = ${vec3('ember-100')}; // hottest flame

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
  return v;
}
// Domain-warped noise gives the long, swooping shapes from the posters.
float swoop(vec2 q, float t) {
  vec2 w = vec2(fbm(q + vec2(0.0, t)), fbm(q + vec2(5.2, 1.3 - t)));
  return fbm(q + w * 1.8);
}

// Colour ramp across the burning band: 0 = burn front, 1 = untouched paper.
vec3 ramp(float t) {
  vec3 c = mix(HOT, EMBER, smoothstep(0.00, 0.10, t));
  c = mix(c, INFERNO,   smoothstep(0.14, 0.34, t));
  c = mix(c, AFTERGLOW, smoothstep(0.36, 0.58, t));
  c = mix(c, BLAZE,     smoothstep(0.55, 0.68, t) * 0.55);
  c = mix(c, uPaper,    smoothstep(0.60, 1.00, t));
  return c;
}

void main() {
  vec2  p = gl_FragCoord.xy;
  float m = min(uRes.x, uRes.y);
  vec2  q = p / m * 1.3;
  float t = uTime * 0.06;

  float dist = distance(p, uOrigin);
  float n  = swoop(q, t);
  float n0 = swoop(uOrigin / m * 1.3, t);
  float d  = dist + (n - n0) * min(dist, 0.5 * m) * 1.6;

  float bandW = 0.14 * m;           // width of the glowing gradient band
  float e = d - uRadius;            // > 0 : paper, < 0 : burned away

  // Film grain: animated per-pixel noise, used to dither everything.
  float g  = hash(p + fract(uTime * 7.0) * 97.0);
  float g2 = hash(p.yx * 1.31 + fract(uTime * 5.0) * 53.0);

  float rt = clamp(e / bandW + (g - 0.5) * 0.22, 0.0, 1.0);
  vec3 col = ramp(rt);
  col += (g2 - 0.5) * 0.09;         // grain on top of everything

  // Grainy dissolve: the paper breaks apart into speckles at the burn front.
  // Burned areas (e <= 0) take no paper: the hash can return exactly 0, and step(0.0, 0.0) is 1,
  // which would leave stray white-hot specks behind the front.
  float a = clamp(e / (0.035 * m), 0.0, 1.0);
  float alpha = e > 0.0 ? step(g, a * a) : 0.0;
  col = clamp(col, 0.0, 1.0);

  // Fire: just-burned areas blaze white-hot, flicker with rising flame noise,
  // then cool through yellow and orange until the site shows through.
  float depth = max(-e, 0.0);
  float flame = fbm(q * 3.0 + vec2(0.0, -uTime * 1.4));
  float lick  = fbm(q * 7.0 + vec2(uTime * 0.3, -uTime * 2.6));
  float heat  = exp(-depth / (0.2 * m)) * (0.7 + 0.55 * flame + 0.3 * lick);
  // Grain dithers the fire while it's hot, and fades out as it cools, so cooled areas can't
  // flicker back above the visibility threshold (0.02 below) and leave speckles.
  heat = clamp(heat + (g2 - 0.5) * 0.2 * smoothstep(0.0, 0.25, heat), 0.0, 1.2);
  vec3 hc = mix(INFERNO, EMBER, smoothstep(0.08, 0.4, heat));
  hc = mix(hc, FLAME, smoothstep(0.4, 0.7, heat));
  hc = mix(hc, WHITEHOT, smoothstep(0.75, 1.05, heat));
  float ha = smoothstep(0.02, 0.55, heat);

  // Paper on top of the fire (premultiplied alpha "over").
  vec4 paper = vec4(col * alpha, alpha);
  vec4 fire  = vec4(hc * ha, ha);
  gl_FragColor = paper + fire * (1.0 - alpha);
}
`

const RIPPLE_CSS = `
.br-ripple { position: absolute; left: 0; top: 0; pointer-events: none;
  transform: translate(50vw, 50vh); transition: transform 90ms ease-out; }
.br-ring { position: absolute; left: -64px; top: -64px; width: 128px; height: 128px;
  border: 2.5px solid; border-radius: 50%; opacity: 0; box-sizing: border-box;
  animation: br-ring 1.8s cubic-bezier(.2,.6,.3,1) infinite; }
.br-dot { position: absolute; left: -7px; top: -7px; width: 14px; height: 14px;
  border-radius: 50%; animation: br-dot 1.8s ease-in-out infinite; }
@keyframes br-ring { 0% { transform: scale(.12); opacity: .95; } 100% { transform: scale(1); opacity: 0; } }
@keyframes br-dot  { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.4); } }
`

/*
 * The burn's pace: the radius curve below runs over 5s. The sheet is finished sooner, at
 * `duration` (4.5s): by then the last ember has cooled to nothing visible (measured: last pixel
 * at 3.9–4.3s, a 2% speck at most up to 4.6s on a 1920 × 1080 corner click), so the cut is
 * unseen. Stopping early, rather than a shorter curve, keeps the burn itself exactly as it was.
 */
const BURN_PACE_MS = 5000

export default function BurnReveal({ paper, duration = 4500, onIgnite, onDone, label, children }) {
  const sheetRef = useRef(null)
  const stageRef = useRef(null)
  const rippleRef = useRef(null)
  const api = useRef({})
  const [phase, setPhase] = useState('idle') // idle | burning | done
  const [rippleColor] = useState(() => token('inferno-600'))

  // The page waits underneath and doesn't scroll. Before ignition the scrollbar is hidden, so the
  // sheet fills the window. It comes back the moment the fire is lit, while the page is still fully
  // covered, so the page burns in at the width it keeps afterwards (no shift when the sheet goes).
  useEffect(() => {
    if (phase !== 'idle') return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [phase])

  // During the burn the scrollbar is back, so scrolling is held another way.
  useEffect(() => {
    if (phase !== 'burning') return
    const x = window.scrollX
    const y = window.scrollY
    const keys = new Set([' ', 'PageUp', 'PageDown', 'Home', 'End', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'])
    const block = (event) => event.preventDefault()
    const blockKeys = (event) => keys.has(event.key) && event.preventDefault()
    const hold = () => {
      if (window.scrollX !== x || window.scrollY !== y) window.scrollTo({ left: x, top: y, behavior: 'instant' })
    }
    window.addEventListener('wheel', block, { passive: false })
    window.addEventListener('touchmove', block, { passive: false })
    window.addEventListener('keydown', blockKeys)
    window.addEventListener('scroll', hold) // e.g. dragging the scrollbar
    return () => {
      window.removeEventListener('wheel', block)
      window.removeEventListener('touchmove', block)
      window.removeEventListener('keydown', blockKeys)
      window.removeEventListener('scroll', hold)
    }
  }, [phase])

  useEffect(() => {
    sheetRef.current?.focus({ preventScroll: true })
  }, [])

  useEffect(() => {
    // A fresh canvas per setup, so a remount never gets a lost WebGL context back.
    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'
    stageRef.current.append(canvas)
    const s = api.current
    s.radius = -1e6
    s.ox = 0
    s.oy = 0

    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, alpha: true })
    let program
    try {
      if (!gl) throw new Error('No WebGL')
      const compile = (type, source) => {
        const shader = gl.createShader(type)
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader))
        return shader
      }
      program = gl.createProgram()
      gl.attachShader(program, compile(gl.VERTEX_SHADER, VERT))
      gl.attachShader(program, compile(gl.FRAGMENT_SHADER, frag()))
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error('Link failed')
    } catch {
      // Shouldn't happen (Intro checks WebGL first). Don't trap the visitor behind a blank sheet.
      canvas.remove()
      setPhase('done')
      onDone?.()
      return
    }
    gl.useProgram(program)

    // One oversized triangle covers the whole screen.
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'a')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name) => gl.getUniformLocation(program, name)
    const uRes = uniform('uRes')
    const uOrigin = uniform('uOrigin')
    const uRadius = uniform('uRadius')
    const uTime = uniform('uTime')
    gl.uniform3fv(uniform('uPaper'), rgb(token(paper)))

    const draw = (now) => {
      gl.uniform1f(uTime, now / 1000)
      gl.uniform1f(uRadius, s.radius)
      gl.uniform2f(uOrigin, s.ox, s.oy)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // Sized to the canvas's own box, which also narrows when the scrollbar comes back at ignition
    // (that fires no window resize, so it's observed).
    const resize = () => {
      s.dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * s.dpr)
      canvas.height = Math.round(canvas.clientHeight * s.dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(uRes, canvas.width, canvas.height)
      draw(performance.now())
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)

    s.ignite = (clientX, clientY) => {
      const w = canvas.width
      const h = canvas.height
      const dpr = s.dpr
      // From the click or tap; from the keyboard, the centre.
      s.ox = clientX != null ? clientX * dpr : w / 2
      s.oy = clientY != null ? h - clientY * dpr : h / 2 // WebGL's y axis points up

      const m = Math.min(w, h)
      const far = Math.max(
        Math.hypot(s.ox, s.oy),
        Math.hypot(w - s.ox, s.oy),
        Math.hypot(s.ox, h - s.oy),
        Math.hypot(w - s.ox, h - s.oy),
      )
      const end = far + 1.6 * m // every pixel burned AND cooled

      const start = performance.now()
      const tick = (now) => {
        const elapsed = now - start
        const t = Math.min(elapsed / BURN_PACE_MS, 1)
        s.radius = end * Math.pow(t, 1.35) // starts slow, then catches
        draw(now)
        if (elapsed < duration) s.raf = requestAnimationFrame(tick)
        else {
          setPhase('done')
          onDone?.()
        }
      }
      setPhase('burning')
      onIgnite?.()
      s.raf = requestAnimationFrame(tick)
    }

    return () => {
      cancelAnimationFrame(s.raf)
      s.ignite = null
      observer.disconnect()
      gl.getExtension('WEBGL_lose_context')?.loseContext()
      canvas.remove()
    }
    // Set up once; props are read at ignition time.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (phase === 'done') return null

  // Move the ripple with the cursor (direct style update, no re-render). On touch screens it
  // stays put as a hint.
  const moveRipple = (event) => {
    if (event.pointerType === 'touch' || !rippleRef.current) return
    rippleRef.current.style.transform = `translate(${event.clientX}px, ${event.clientY}px)`
  }

  const ignite = (clientX, clientY) => {
    if (phase !== 'idle') return
    api.current.ignite?.(clientX, clientY)
  }

  return (
    <div
      ref={sheetRef}
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(event) => ignite(event.clientX, event.clientY)}
      onPointerMove={moveRipple}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        ignite()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        cursor: phase === 'idle' ? 'none' : 'default', // the ripple dot is the cursor
        pointerEvents: phase === 'idle' ? 'auto' : 'none',
        outline: 'none',
        touchAction: 'manipulation',
        // The paper colour until the canvas has drawn, so the page never shows through on the
        // first frame. From ignition the canvas alone draws the sheet.
        background: phase === 'idle' ? `var(--color-${paper})` : undefined,
      }}
    >
      <div ref={stageRef} style={{ position: 'absolute', inset: 0 }} />
      {children && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            opacity: phase === 'idle' ? 1 : 0,
            transition: 'opacity 400ms ease',
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}
      {phase === 'idle' && (
        // Starts in the centre (where it stays on touch screens), then follows the mouse.
        <div ref={rippleRef} aria-hidden="true" className="br-ripple">
          {[0, 1, 2].map((i) => (
            <span key={i} className="br-ring" style={{ borderColor: rippleColor, animationDelay: `${i * 0.6}s` }} />
          ))}
          <span className="br-dot" style={{ background: rippleColor }} />
        </div>
      )}
      <style>{RIPPLE_CSS}</style>
    </div>
  )
}
