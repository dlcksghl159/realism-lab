/** One world in centimetres. Keep the physical image plane constant when moving the frame. */
import { framing } from '../../skills/realism-lab/scripts/framing.mjs'
import { boxes, degrees } from './dial.js'
import { Night, legs } from './night.js'
import { snapshot } from './clockwork.js'
import { controller } from './walker.js'

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
const mix = (a, b, k) => a + (b - a) * k

export function portrait() {
  const game = new Night('drift')
  Object.assign(game.root, { x: 4, z: 24, yaw: 2.28 })
  game.closest()
  game.actor = controller(legs, game.root, boxes)
  game.now = snapshot(game.root, game.actor.rig.feet)
  game.prev = game.now
  return game
}

export function frame(
  view,
  { eye, aim, fov, span, centre = [0.5, 0.5], aperture = 0, focus, depth = 0, exposure = 1.31 },
) {
  const { cam, lens } = view
  const { width: w, height: h } = lens.target
  const d = Math.hypot(...eye.map((v, i) => v - aim[i]))
  cam.position.fromArray(eye)
  cam.lookAt(...aim)
  cam.fov = fov ?? (2 * Math.atan((0.5 * span) / d)) / degrees
  if (centre[0] !== 0.5 || centre[1] !== 0.5)
    cam.setViewOffset(w, h, (0.5 - centre[0]) * w, (0.5 - centre[1]) * h, w, h)
  else cam.clearViewOffset()
  cam.updateMatrixWorld()
  Object.assign(lens, { aperture, focus: focus ?? d, depth })
  lens.display.exposure.value = exposure
}

function orbit(x, y, z, azimuth, elevation, distance) {
  const s = distance * Math.cos(elevation)
  return [x + Math.sin(azimuth) * s, y + distance * Math.sin(elevation), z + Math.cos(azimuth) * s]
}

export function title(aspect, t = 0) {
  const full = aspect >= 1.14
  const wave = Math.sin(0.213 * t)
  const phi = -0.36 + wave * 0.054
  const height = full ? 3.96 + Math.sin(0.275 * t) * 0.54 : 5.27 + wave * 0.41
  const d = 14.4
  const x = full ? mix(0.72, 0.703, smooth((aspect - 1.22) / 0.6)) : 0.5
  const y = full ? 0.554 : 0.498
  const across = full ? mix(16.85, 14.86, smooth((aspect - 1.15) / 0.51)) : 8.94
  return {
    eye: [4 + Math.sin(phi) * d, height, 24 + Math.cos(phi) * d],
    aim: [4, 1.32, 24],
    span: Math.max(full ? 7.56 : 12.8, across / aspect),
    centre: [x, y],
    aperture: 0.283,
    focus: Math.hypot(d, height - 1.32) - 0.72,
    depth: 1.4,
    exposure: 1.3,
  }
}

export function chase({ x, z }, width, height) {
  const v = framing({ width, height, fov: 37, tilt: 62, vertical: 27, minimumWidth: 24 })
  return { eye: [x, 0.75 + v.rise, z + v.back], aim: [x, 0.75, z], fov: 37 }
}

export function finale(aspect, t) {
  const k = smooth(t / 5.6)
  return {
    eye: [mix(-7, 10, k), mix(25, 30, k), mix(23, -2, k)],
    aim: [0, 22, -55],
    span: Math.max(48, 50 / aspect) * mix(1, 0.865, k),
    aperture: 1.1,
    depth: 6.4,
    exposure: 1.34,
  }
}

export const portraits = {
  beetle: {
    name: 'Moonwinder',
    angle: 0,
    pitch: 19,
    span: 7.36,
    wide: 8.49,
    d: 14.4,
    depth: 1.21,
    focus: -0.91,
    aperture: 0.28,
  },
  west: {
    name: 'West owl',
    angle: 0,
    pitch: 15,
    span: 11,
    wide: 8.58,
    d: 18,
    depth: 1.63,
    focus: -0.84,
    aperture: 0.31,
  },
  east: {
    name: 'East owl',
    angle: 0,
    pitch: 15,
    span: 11,
    wide: 8.58,
    d: 18,
    depth: 1.63,
    focus: -0.84,
    aperture: 0.31,
  },
  clock: {
    name: 'Sky clock',
    angle: 0,
    pitch: 4,
    span: 48,
    wide: 54,
    d: 64,
    depth: 6.4,
    focus: 0,
    aperture: 1.1,
  },
  bench: {
    name: 'Workshop',
    angle: 0,
    pitch: 8,
    span: 62,
    wide: 105,
    d: 105,
    depth: 15,
    focus: -4,
    aperture: 0.59,
  },
}

export function study(view, game, p, aspect) {
  const subject = portraits[p.subject]
  const owl = game.eyes[p.subject === 'west' ? 0 : 1]
  const { x, z, yaw } = game.root
  const actor = p.subject === 'beetle'
  const [a, b, c, r] = actor
    ? [x, 1.39, z, yaw - Math.PI + 0.48]
    : p.subject === 'clock'
      ? [0, 22, -55, 0]
      : p.subject === 'bench'
        ? [0, 10, -7, 0.065]
        : [owl.x, 3.45, owl.z, Math.PI - owl.angle + 0.18]
  const angle = r + p.angle * degrees
  frame(view, {
    eye: orbit(a, b, c, angle, p.pitch * degrees, subject.d),
    aim: [a, b, c],
    span: Math.max(subject.span, subject.wide / aspect) / p.zoom,
    exposure: p.exposure,
    aperture: subject.aperture * p.blur,
    focus: subject.d + subject.focus + subject.d * p.focus,
    depth: subject.depth,
  })
}

export function tableau(
  view,
  game,
  { still = false, page = 'play', t = 0, alpha = 1, photo = null, quality = 2 },
) {
  const { uniforms: u, lens, cloud } = view
  const { width, height } = lens.target
  const ratio = width / height
  const s = game.pose(alpha)
  const story = page === 'title',
    win = page === 'win'
  const timer = still ? 0 : t
  if (story) {
    s.time = timer
    s.feel = still ? 0 : 0.38
    const beat = (timer + 3.8) % 13.6
    s.open = still ? 0 : smooth((beat - 7.9) / 1.6) * smooth((13.1 - beat) / 1.53)
    s.wind = timer * 0.56
  }
  if (win) {
    s.time += timer
    s.wind += timer * 0.41
  }
  view.state(game)
  view.pose(s)
  if (story) view.sky({ count: 3, sky: 0.38, finish: 0 }, timer, still)
  if (win) view.sky({ count: 3, sky: 1, finish: still ? 4.6 : t }, s.time, still)
  if (photo) study(view, game, photo, ratio)
  else
    frame(
      view,
      story ? title(ratio, timer) : win ? finale(ratio, still ? 4.6 : t) : chase(s.body, width, height),
    )
  const playing = !story && !win && !photo
  const atm = photo?.atmosphere ?? true
  const hints = playing || photo?.signals
  const crisp = photo?.surface ?? true
  const rich = quality > 0 || photo
  u.motion.value = u.drifting.value = still ? 0 : 1
  u.playerLight.value = hints ? 1.4 : 0
  u.guidance.value = hints ? 1 : story ? 0.36 : 0
  u.watch.value = hints ? 1 : story ? 0.32 : 0
  u.mist.value = atm && rich ? 0.325 : 0
  u.raysOn.value = hints && rich ? 1 : 0
  u.polish.value = rich && crisp ? 0.92 : 0
  u.shadow.value = crisp ? 1 : 0
  u.castTurn.value = crisp ? 1 : 0
  u.scratch.value = crisp ? 1 : 0
  u.accent.value = crisp ? 1 : 0
  cloud.visible = atm && !still && !!rich
  lens.display.bloom.value = atm && rich ? 0.103 : 0
  lens.high = quality >= 2 || !!photo
  view.gloss.resolution = quality >= 2 ? 0.56 : 0.34
  view.shadow.n = quality >= 2 ? 512 : 256
  view.draw()
}
