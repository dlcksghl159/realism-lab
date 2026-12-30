// Film clock in seconds. Only Camera rounds the scene itself to visible ticks.
import { modes, defaultSettings } from '../../../web/wake/motion.mjs'
import { buildDeck } from '../../../web/wake/deck.mjs'
import { clamp, xyz } from '../../../web/wake/space.mjs'

export const fps = 60,
  frames = 32 * fps,
  width = 1920,
  height = 1080,
  pane = 820
export const cuts = [0, 4, 10, 16, 22, 28].map((t) => t * fps)
export const hold = 4.5
export const details = [
  { speed: 0.5, add: 3.2, type: '2d' },
  {
    speed: 0.5,
    add: 0,
    type: '3d',
    lens: { azimuth: 0.083, elevation: 0.11, distance: 2.55, offset: 0.735, height: 1.29 },
  },
  {
    speed: 1,
    add: 4,
    type: '3d',
    lens: { azimuth: 0.09, elevation: 0.083, distance: 5, offset: 0.135 },
  },
  { speed: 0.3333333333333333, add: 0, type: '2d' },
]
export function scores() {
  return modes.map((trial, k) => {
    const settings = { ...defaultSettings, trial }
    if (k === 2) settings.rate = 12
    const d = buildDeck(settings)
    return { name: trial, ...details[k], deck: d, index: k }
  })
}
export function cue(frame, table) {
  const t = frame / fps
  const i = cuts.findLastIndex((f) => f <= frame)
  if (i === 0 || i === 5) {
    const p = (i === 5 ? t - 28 : t + 4) / 8
    const a = 2 * Math.PI * p
    return {
      i,
      local: t - cuts[i] / fps,
      title: true,
      time: 8 * p,
      lens: {
        azimuth: 0.205 + 0.042 * Math.sin(a - 0.74),
        elevation: 0.077 - 0.014 * Math.cos(a),
        distance: 5.39 - 0.44 * Math.sin(a + 0.71),
        offset: -0.554 + 0.054 * Math.cos(a),
      },
    }
  }
  const config = table[i - 1]
  const local = t - cuts[i] / fps
  const time = config.deck.at + config.add + (clamp(local, 0, hold) - hold) * config.speed
  return { i, local, title: false, time, ...config }
}
export function shutter(frame, j, count, base, end) {
  return clamp(frame + ((j + 0.5) / count - 0.5) * 0.48, base, end - 0.001)
}
export function probes(scene) {
  if (scene.trial === 'water') return [scene.body.p, [0, scene.referenceY, 0]]
  if (scene.trial === 'cloth') return [scene.ribbon.at(-1), scene.ribbons.fine.at(-1)]
  if (scene.trial === 'marker')
    return [scene.marker.p, scene.marker.foot].map((p) => xyz(scene.body, p))
  return [scene.camera, scene.driven.ref].map((x) => [x, 0.515, 0])
}
