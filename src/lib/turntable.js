/**
 * Geometry of the tilted Categories turntable on screen, shared by the wheel (to draw its edge
 * and size its box) and the picker (to find the largest wheel that fits). Keep TILT and
 * PERSPECTIVE in step with TurntableWheel.css.
 */
export const TILT = (40 * Math.PI) / 180
export const PERSPECTIVE = 1100
/** The platter's solid edge, in px below its front rim. */
export const DEPTH = 18
/** The upright pointer: its height, and how far its tip reaches over the front rim, in px. */
export const POINTER_HEIGHT = 44
export const POINTER_OVERLAP = 4

/**
 * Where a point of the flat wheel (x, y in px from its centre, y down) lands on screen, in px
 * from the same centre, once tilted back about it.
 */
export function project(x, y) {
  const scale = PERSPECTIVE / (PERSPECTIVE - y * Math.sin(TILT))
  return [x * scale, y * Math.cos(TILT) * scale]
}

/**
 * The tilted wheel of diameter d on screen, in px from its centre: how far its disc reaches up
 * (top) and down (bottom), half its width, and its lowest point: the bottom of its edge, or of
 * the pointer hanging from its front rim.
 */
export function extent(d) {
  const r = d / 2
  let top = 0
  let bottom = 0
  let halfW = 0
  for (let step = 0; step < 360; step += 2) {
    const t = (step * Math.PI) / 180
    const [x, y] = project(r * Math.cos(t), r * Math.sin(t))
    top = Math.max(top, -y)
    bottom = Math.max(bottom, y)
    halfW = Math.max(halfW, Math.abs(x))
  }
  return { top, bottom, halfW, lowest: bottom + Math.max(DEPTH, POINTER_HEIGHT - POINTER_OVERLAP) }
}

