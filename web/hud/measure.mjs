/** One disk per pose, two editable placements shared by all frames.
 * All measurements stay in source coordinates, independent of the preview. */
import { measureHud } from '../../skills/realism-lab/scripts/landmarks.mjs'
import { slot } from '../../skills/realism-lab/scripts/marker.mjs'

export const clamp = (value, lo, hi) => Math.max(lo, Math.min(value, hi))
export const clone = (value) => JSON.parse(JSON.stringify(value))
export const bounds = ({ x, y, width, height }) => [x, y, x + width, y + height]
const view = ({ width, height }) => [0, 0, width, height]
const size = ({ width, height }) => Math.min(width, height)
const center = ({ x, y, width, height }) => [x + width / 2, y + height / 2]
export function initial(width, height, n) {
  const s = Math.min(width, height)
  const poses = Array.from({ length: n }, () => ({
    x: width * 0.5,
    y: height * 0.6,
    radius: Math.max(1, Math.round(s * 0.04)),
  }))
  const rect = { x: width * 0.28, y: height * 0.58, width: width * 0.44, height: height * 0.12 }
  return {
    width,
    height,
    poses,
    layouts: [rect, { ...rect, y: height * 0.82 }],
    margin: Math.round(s * 0.015),
  }
}
export function edit(data, group, i, field, value) {
  if (!Number.isFinite(value)) return
  const { width: w, height: h } = data
  if (group === 'margin') {
    data.margin = clamp(value, 0, size(data))
    return
  }
  if (group === 'poses') {
    const p = data.poses[i]
    if (field === 'x' || field === 'y') p[field] = clamp(value, 0, field === 'x' ? w : h)
    if (field === 'radius') p.radius = clamp(value, 0, size(data) / 2)
  } else if (group === 'layouts') {
    const r = data.layouts[i]
    if (field === 'width' || field === 'height')
      r[field] = clamp(value, 1, field === 'width' ? w : h)
    r.x = clamp(field === 'x' ? value : r.x, 0, w - r.width)
    r.y = clamp(field === 'y' ? value : r.y, 0, h - r.height)
  }
}
export function check(data, pose, layout) {
  const disk = data.poses[pose],
    box = data.layouts[layout]
  const { closest, blocked, clipped } = measureHud(
    view(data),
    [{ ...disk, id: 'focus' }],
    [{ id: 'hud', rect: bounds(box) }],
    data.margin,
  )
  return { gap: closest.gap, warning: blocked.length !== 0, clipped: clipped.length !== 0 }
}
export function grade({ gap, warning, clipped }) {
  if (clipped) return 'cropped'
  return gap < 0 ? 'overlap' : gap === 0 ? 'touching' : warning ? 'near' : 'clear'
}
// Keep a box around every disk. This conservative suggestion may skip a
// diagonal gap. A manual placement always uses the true corner distance.
export function propose(data, layout) {
  const rect = data.layouts[layout]
  if (data.poses.every((_, i) => !check(data, i, layout).warning)) return { ...rect }
  const precision = 128
  const scale = (values) => values.map((v) => v * precision)
  const obstacles = data.poses.map(({ x, y, radius }) => {
    const r = radius + data.margin + 1 / precision
    return scale([x - r, y - r, x + r, y + r])
  })
  const half = [rect.width / 2, rect.height / 2]
  const xy = slot(scale(view(data)), scale(center(rect)), scale(half), obstacles)
  if (!xy) return null
  const proposal = { ...rect, x: xy[0] / precision - half[0], y: xy[1] / precision - half[1] }
  const state = { ...data, layouts: [proposal] }
  if (data.poses.some((_, i) => check(state, i, 0).warning)) return null
  return proposal
}
// JSON export deliberately contains no names, image data or environment information.
export function report(data, sample) {
  const { width, height, margin, poses, layouts } = data
  return {
    version: 1,
    width,
    height,
    units: sample ? 'css-px' : 'image-px',
    origin: 'top-left',
    margin,
    layouts: layouts.map(({ x, y, width, height }) => ({ x, y, width, height })),
    frames: poses.map(({ x, y, radius }, i) => ({
      index: i + 1,
      target: { x, y, radius },
      checks: layouts.map((_, j) => check(data, i, j)),
    })),
  }
}
// A report may come from an engine, another locale or a private test run.
// Read only geometry. Recompute every outcome, ignoring saved verdicts.
export function restore(template, source, isSample) {
  const same = (a, b) => {
    if (a !== b) throw Error('wrongReport')
  }
  const valid = (n, lo, hi) => {
    if (!Number.isFinite(n) || n < lo - 1e-7 || n > hi + 1e-7) throw Error('wrongReport')
    return clamp(n, lo, hi)
  }
  same(source?.version, 1)
  same(source.units, isSample ? 'css-px' : 'image-px')
  same(source.origin, 'top-left')
  same(source.width, template.width)
  same(source.height, template.height)
  same(Array.isArray(source.frames), true)
  same(source.frames.length, template.poses.length)
  same(Array.isArray(source.layouts), true)
  same(source.layouts.length, 2)
  const { width: w, height: h } = template
  const poses = source.frames.map((row, i) => {
    same(row?.index, i + 1)
    const point = row.target
    return {
      ...template.poses[i],
      x: valid(point?.x, 0, w),
      y: valid(point?.y, 0, h),
      radius: valid(point?.radius, 0, size(template) / 2),
    }
  })
  const layouts = source.layouts.map((box) => {
    const width = valid(box?.width, 1, w),
      height = valid(box?.height, 1, h)
    return { x: valid(box.x, 0, w - width), y: valid(box.y, 0, h - height), width, height }
  })
  return { width: w, height: h, poses, layouts, margin: valid(source.margin, 0, size(template)) }
}
