import { lab } from './pictures.mjs'
import { sensor, parts, inspect } from '../../web/reed/sensor.mjs'
import { evaluate } from '../../web/reed/requests.mjs'
import { angle, gate } from '../../skills/realism-lab/scripts/optics.mjs'
import { V, rad } from '../../web/reed/form.mjs'

function survey({ gl, read, view: v, w, h }, pose, probe) {
  const { camera, fields, common } = v
  const { origin, target, time, focal, sun } = pose
  camera.position.set(...origin)
  camera.lookAt(...target)
  camera.fov = angle(gate(w, h).y, focal)
  camera.updateProjectionMatrix()
  common.sun.value.copy(sun).normalize()
  fields.gem.value = fields.grain.value = fields.grade.value = fields.enabled.value = 0
  const { state } = v.draw(time)
  const id = probe.read(),
    m = inspect(v, id),
    verdict = evaluate(state, m, null)
  // Freeze the score with the real occluders in place. Only then
  // isolate the material from any bright foreground leaves.
  if (!pose.through) {
    try {
      for (const [, scene] of v.frontPasses) scene.visible = false
      v.draw(time, v.fields.focus.value, { reusePose: true })
    } finally {
      for (const [, scene] of v.frontPasses) scene.visible = true
    }
  }
  const color = read()
  const numbers = id.raw
  const nominal = { a: m.a, b: m.b }
  const eye = pose.side === -1 ? 'b' : 'a'
  let a = 0,
    b = 0,
    peaks = 0,
    high = 0,
    total = 0,
    energy = 0,
    cx = 0,
    cy = 0,
    block = 0
  for (let j = 0; j < numbers.length; j += 4) {
    const code = numbers[j]
    if (code === parts.a) a++
    if (code === parts.b) b++
    if (code !== parts[eye]) continue
    const x = ((j / 4) % w) + 0.5,
      y = h - Math.floor(j / 4 / w) - 0.5
    const c = 0.2126 * color[j] + 0.7152 * color[j + 1] + 0.0722 * color[j + 2]
    high = Math.max(high, c)
    total += c
    if (c >= 90) {
      peaks++
      energy += c
      cx += (c * (x - nominal[eye].x)) / nominal[eye].r
      cy += (c * (y - nominal[eye].y)) / nominal[eye].r
    }
    if (numbers[j + 1]) block++
  }
  if (gl.getError() || gl.isContextLost()) throw Error('Portrait render failed')
  const r = (n) => +n.toFixed(5)
  const n = eye === 'a' ? a : b
  return {
    blink: r(state.blink),
    a,
    b,
    block,
    peaks,
    high: r(high),
    mean: n ? r(total / n) : '',
    cx: peaks ? r(cx / energy) : '',
    cy: peaks ? r(cy / energy) : '',
    result: verdict.headline,
    tip: m.tip.pixels,
  }
}
window.faceTest = ({ portrait = true, detail = 1, images = false, through = false, eyeGrid = 1 }) => {
  const L = lab(864, 432, { detail, portrait, layered: true, samples: 0, eyeGrid })
  const { view: v } = L,
    probe = sensor(v)
  L.size(false)
  const rows = [],
    photos = []
  const names = portrait ? 'revised' : 'first'
  const add = (test, side, i, options) => {
    const key = { name: names, detail, test, side, i }
    const parameters = {
      through,
      time: 0.1,
      origin: [-160, 185, 1650],
      target: [-29, 78, 12],
      focal: 945,
      sun: V(-0.68, 0.76, 0.48),
      side,
      ...options,
    }
    rows.push({ ...key, ...survey(L, parameters, probe) })
  }
  for (const side of [1, -1]) {
    const from = [-160, 185, side * 1650],
      aim = [-29, 78, side * 12]
    const sun = V(-0.68, 0.76, 0.48 * side)
    for (let j = 0; j <= 12; j++) {
      const a = (-80 + 12 * j) * rad
      add('light', side, j, { origin: from, target: aim, sun: V(Math.sin(a), 0.72, side * Math.cos(a)) })
    }
    for (let j = 0; j <= 30; j++) {
      const a = (-59 + 2.6 * j) * rad
      const origin = [-21 + 1650 * Math.sin(a), 187, side * (18 + 1650 * Math.cos(a))]
      add('orbit', side, j, { origin, target: aim, sun })
    }
    for (let j = 0; j <= 24; j++) {
      add('lid', side, j, { origin: from, target: aim, sun, time: 5.16 + 0.005 * j, focal: 737 })
    }
  }
  const play = [0.1, 1.22, 1.74, 5.22, 7.58, 7.707, 7.79, 7.927, 9.741, 9.97, 10.2]
  for (const time of play) {
    v.bird.step(time)
    const aim = time >= 7.67 && time < 8 ? v.bird.markers().center.toArray() : [-15, 36, 0]
    add('play', 1, time, { time, origin: [0, 158, 1850], target: aim, focal: 235 })
  }
  const head = v.bird.pose.head.geometry
  const stats = { vertices: head.attributes.position.count, triangles: head.index.count / 3 }
  if (images) {
    L.size(true)
    v.common.sun.value.copy(V(-0.68, 0.76, 0.48)).normalize()
    // Re-rendering a complete pinhole scene per lens sample keeps the
    // projection and camera target fixed for each before/after pair.
    for (const [key, options] of Object.entries({
      detail: { time: 0.1, origin: [-160, 185, 1650], target: [-29, 78, 12], focal: 945, mode: 'sharp' },
      portrait: { time: 0.1, origin: [-160, 185, 1650], target: [-29, 78, 12], focal: 690 },
      near: { time: 0.1, origin: [-540, 185, 1650], target: [-32, 79, 12], focal: 690 },
      far: { time: 0.1, origin: [530, 192, 1640], target: [-30, 77, 0], focal: 575 },
      blink: { time: 5.22, origin: [-110, 75, 1740], target: [-27, 73, 5], focal: 532 },
      play: { time: 0.1, origin: [0, 158, 1850], target: [-15, 36, 0], focal: 235, mode: 'post' },
    })) {
      const p = L.pose(options, options.mode === 'post' ? 6.3 : 12)
      L.shot.render({ ...p, mode: options.mode }, options.mode ? 1 : 256, 0, 1)
      photos.push([names + '-' + key, L.renderer.domElement.toDataURL()])
    }
  }
  return { rows, stats, images: photos }
}
