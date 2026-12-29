/** One placement function for visible controls, taps, the diagram and perspective.
 * x,z are horizontal model coordinates. Return CSS pixels from the upper left.
 */
import { laneZ, firstX, pitch } from './rail.mjs'
import { makePicker, resolvePick } from '../../skills/realism-lab/scripts/selection.mjs'
const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

export function project(frame, w, h) {
  const { az, el, fov, at, width } = frame
  const scale = w / width,
    aspect = w / h
  const d = width / (aspect * 2 * Math.tan((fov * Math.PI) / 360))
  const s = Math.sin(az),
    c = Math.cos(az),
    a = Math.cos(el),
    b = Math.sin(el)
  return (x, y, z) => {
    const dx = x - at[0],
      dy = y - at[1],
      dz = z - at[2],
      u = c * dx - s * dz,
      r = s * dx + c * dz
    const k = (scale * d) / (d - a * r - b * dy)
    return { x: w * 0.5 + k * u, y: h * 0.5 - k * (a * dy - b * r), k }
  }
}

export function table(w, h, diagram = false, zoom = false) {
  if (![w, h].every((x) => Number.isFinite(x) && x > 0)) throw RangeError('Board size')
  const aspect = w / h
  const narrow = zoom || Math.min(w / 1198, h / 506) < 0.705
  const width = narrow
    ? Math.max(458, aspect * (diagram ? 389 : 362))
    : Math.max(1198, aspect * (diagram ? 547 : 507))
  const mid = narrow ? 310 : 0
  const frame = {
    width: width,
    at: [mid, narrow ? 6 : 1, 0],
    az: 0,
    el: narrow ? 1.093 : 0.995,
    fov: narrow ? 12 : 14,
  }
  const scale = w / width
  const viewBox = [mid - width * 0.5, (-0.5 * h) / scale, width, h / scale]
  const point = diagram
    ? (x, y, z) => ({ x: (x - mid) * scale + w / 2, y: z * scale + h / 2, k: scale })
    : project(frame, w, h)
  const centres = [0, 1, 2].map((i) => point(narrow ? 145 : 157, diagram ? 0 : 9, laneZ(i)))
  const gap = Math.min(centres[1].y - centres[0].y, centres[2].y - centres[1].y)
  const badge = clamp(0.547 * gap, 34, 54)
  const font = clamp(scale * 13.15, 11, 16)
  const block = Math.min(Math.max(44, gap * 0.908), 133)
  const rows = centres.map(({ x, y, k }, i) => {
    const z = laneZ(i)
    const last = point(514, 11, z)
    const x0 = x - badge * 0.641,
      x1 = Math.min(w - 2, last.x + 7)
    const box = [x0, y - block * 0.5, x1, y + block * 0.5, Math.min(11, block / 3)]
    const pieces = []
    for (let j = 4; j >= 1; j--) {
      const cx = firstX(j)
      const a = point(cx, diagram ? 0 : 14, z)
      pieces.push({ ...a, span: pitch * a.k })
    }
    return { x, y, k, box, pieces }
  })
  const measure = makePicker(rows.map(({ box }, id) => ({ box, id })))
  return {
    w,
    h,
    diagram,
    narrow,
    point,
    frame,
    viewBox,
    rows,
    badge,
    gap,
    font,
    block,
    scale,
    pick: (x, y) => resolvePick(measure(x, y)),
  }
}
/** Track only the loaded leg. Blend the camera between two admissible end
 * frames by distance travelled on the rail, including the ramp and stop.
 * The engine makes the empty approach and return off screen. */
export function follow(layout, frame, trip) {
  const { phase, motor } = frame
  if (!layout.narrow || !['pull', 'push', 'switch'].includes(phase)) return layout
  const stage = trip.phases.find((p) => p.name === phase)
  let u = 1
  if (phase !== 'switch') {
    const yard = phase === 'pull' ? stage.start : stage.end
    const bridge = phase === 'pull' ? stage.end : stage.start
    u = Math.max(0, Math.min(1, (motor.station - yard) / (bridge - yard)))
  }
  const width = layout.frame.width,
    [x, y, z] = layout.frame.at
  const delta = Math.min(0, -510 + width * 0.412 - x) * u
  if (!delta) return layout
  const viewBox = layout.viewBox.slice()
  viewBox[0] += delta
  return { ...layout, viewBox, frame: { ...layout.frame, at: [x + delta, y, z] } }
}
