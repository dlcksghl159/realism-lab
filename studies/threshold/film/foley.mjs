/** Events in movie seconds, independent of audio sample rate. */
import { pose, fps, frames, cuts, attempts } from './edit.mjs'
export const duration = frames / fps

export function onScreen(f) {
  const i = cuts.findIndex((n) => n > f) - 1
  return [0, 1, 2, 3, 4, 6, 7, 8].includes(i)
}
function crossing(i, t) {
  let lo = cuts[i],
    hi = cuts[i + 1]
  if (!(t >= pose(lo).t && t < pose(hi - 1e-7).t)) return
  for (let k = 0; k < 44; k++) {
    const m = (hi + lo) / 2
    if (pose(m).t < t) lo = m
    else hi = m
  }
  return (lo + hi) / 2 / fps
}
export function score() {
  const output = []
  function add(type, at, gain, pan = 0, extra = {}) {
    if (at !== undefined) output.push({ type, at, gain, pan, ...extra })
  }
  // Time the floor texture to the axle crossing each grout line. This
  // simplified cue intentionally leaves out the offset to a tread vertex.
  for (const i of [0, 1, 2, 3, 4, 6, 7, 8]) {
    const gain = [0.94, 0.44, 0.47, 0.24, 0.13, 0, 0.2, 0.53, 0.37][i]
    for (const z of [-0.235, 0.235])
      for (let j = -12; j < 12; j++) {
        const t = z - (j + 0.5) * 0.32
        add('joint', crossing(i, t), gain * (z < 0 ? 0.72 : 1), i === 0 ? -0.21 : 0, { i, t, z, j })
      }
    // The section of the tire has 23 identical lugs. Each long edge
    // between lugs lies flat half a pitch after the initial pose.
    const pitch = 1.0927979847268656 / 23
    if (i !== 4 && i !== 6)
      for (let j = 0; j < 116; j++) {
        const t = (j + 0.5) * pitch - 2.5
        add('lug', crossing(i, t), gain, -0.09, { i, t, j })
      }
    const t = attempts[+(i >= 6)].press
    add('lever', crossing(i, t), i === 2 ? 0.63 : 0.43, i === 2 ? -0.2 : 0, { i, t })
    add('catch', crossing(i, t + 1), 0.49, 0.15, { i, t: t + 1 })
  }
  add('marker', cuts[4] / fps, 0.34, -0.33)
  add('stop', crossing(4, attempts[0].at - 1e-10), 0.63, -0.4)
  add('slide', cuts[5] / fps, 0.58)
  add('read', (cuts[5] + 0.348 * (cuts[6] - cuts[5])) / fps, 0.35)
  add('marker', cuts[6] / fps, 0.34, 0.28)
  add('pass', crossing(6, attempts[1].at), 0.48, 0.28)
  return output.sort((a, b) => a.at - b.at)
}
