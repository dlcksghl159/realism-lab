/** Short mechanical effects. Rates, mode frequencies and decay constants are
 * art direction, not measurements of these meshes. Values below are Hz and s.
 */
import { playMono } from '../../skills/realism-lab/scripts/pan.mjs'
const steel = [
  [387, 0.029, 0.35],
  [1183, 0.032, 0.26],
  [2712, 0.059, 0.42],
  [5617, 0.022, 0.22],
]
const caseWood = [
  [230, 0.045, 0.54],
  [477, 0.019, 0.38],
  [982, 0.023, 0.19],
  [1897, 0.01, 0.11],
]
const spring = [
  [604, 0.055, 0.19],
  [1323, 0.22, 0.38],
  [2571, 0.088, 0.39],
  [3708, 0.17, 0.28],
  [4962, 0.112, 0.14],
]
const clapper = [
  [663, 0.133, 0.25],
  [1548, 0.232, 0.56],
  [1561, 0.273, 0.2],
  [2978, 0.196, 0.37],
  [4199, 0.084, 0.19],
]
const housing = [
  [97, 0.201, 0.61],
  [198, 0.177, 0.45],
  [336, 0.068, 0.17],
  [531, 0.096, 0.21],
  [717, 0.114, 0.14],
]
const bronze = [
  [195, 0.31, 0.58],
  [434, 0.429, 0.49],
  [667, 0.336, 0.22],
  [973, 0.371, 0.24],
  [1679, 0.52, 0.18],
  [1685, 0.459, 0.16],
  [3028, 0.227, 0.12],
]
const lengths = {
  tap: 0.23,
  wood: 0.28,
  brass: 0.42,
  lever: 0.28,
  ring: 1.37,
  turn: 0.31,
  latch: 1.15,
  notice: 0.56,
  close: 0.93,
  dawn: 3,
}
export function soundData(id, hz = 48000) {
  const out = new Float32Array(Math.ceil(lengths[id] * hz))
  let seed = 17823
  const noise = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2147483648 - 1
  function hit(t, modes, strength = 1, size = 1, scrape = 0.2) {
    const offset = Math.round(t * hz)
    const make = modes.map(([fr, decay, weight]) => {
      const w = (2 * Math.PI * fr * size) / hz
      const a = Math.exp(-size / (hz * decay))
      return [2 * Math.cos(w) * a, -a * a, weight * Math.sin(w), 0]
    })
    const n = Math.min(
      out.length - offset,
      Math.ceil((hz * 5.8 * Math.max(...modes.map((m) => m[1]))) / size),
    )
    let grain = 0
    for (let j = 0; j < n; j++) {
      grain = 0.64 * grain + 0.36 * noise()
      let value = grain * scrape * Math.exp(-j / (hz * 0.012))
      for (const m of make) {
        value += m[2]
        const next = m[0] * m[2] + m[1] * m[3]
        m[3] = m[2]
        m[2] = next
      }
      out[j + offset] += strength * value * Math.min(1, j / (hz * 0.00082), (n - j) / (hz * 0.009))
    }
  }
  switch (id) {
    case 'wood':
    case 'brass': {
      const metal = id === 'brass'
      hit(0, metal ? steel : caseWood, 1, 1.12, 0.97)
      hit(0.018, steel, 0.39, 1.22, 0.84)
      hit(0.043, metal ? steel : caseWood, 0.34, 0.86)
      break
    }
    case 'tap':
      hit(0, steel, 1, 1.06)
      hit(0.045, caseWood, 0.83)
      break
    case 'lever':
      hit(0, steel, 1, 0.77, 0.61)
      hit(0.038, steel, 0.52, 1.36)
      hit(0.069, caseWood, 1.6, 0.9)
      break
    case 'ring':
      hit(0, clapper)
      hit(0.013, steel, 0.23)
      hit(0.076, clapper, 0.28)
      break
    case 'turn':
      hit(0, caseWood, 0.73, 1.74, 0.71)
      hit(0.021, steel, 0.85, 0.861, 0.39)
      hit(0.032, steel, 0.49, 0.97, 0.54)
      break
    case 'latch':
      hit(0, steel, 1, 0.77)
      hit(0.062, spring)
      hit(0.1, caseWood, 0.91)
      break
    case 'notice':
      for (let i = 0; i < 7; i++)
        hit(0.026 * i + 0.0036 * i * i, steel, 0.58 + i * 0.045, 1 - 0.05 * i, 0.62)
      hit(0.15, caseWood, 1.53, 0.716)
      break
    case 'close':
      hit(0, steel)
      hit(0.039, housing, 1.5, 0.97, 1.3)
      hit(0.093, caseWood, 1.1, 0.63, 0.83)
      hit(0.126, steel, 0.57, 0.61)
      break
    case 'dawn':
      hit(0, housing, 1.55, 0.94, 0.37)
      hit(0.038, steel)
      hit(0.173, bronze)
      hit(0.244, spring, 0.61, 0.73)
      hit(0.289, bronze, 0.28)
      break
    default:
      throw RangeError('Unknown sound')
  }
  let peak = 0.001
  for (let j = 0; j < out.length; j++) peak = Math.max(peak, Math.abs(out[j]))
  for (let j = 0; j < out.length; j++) out[j] /= peak
  return out
}

export function voices(g, events, emit) {
  const place = (id, gain, p) => {
    const x = p.x - g.root.x,
      z = p.z - g.root.z
    const d = Math.hypot(x, z)
    emit(id, gain / (1 + 0.019 * d), (0.96 * x) / Math.max(5, d))
  }
  for (const e of events) {
    switch (e.type) {
      case 'step':
        emit(
          e.brass ? 'brass' : 'wood',
          e.quiet ? 0.046 : e.brass ? 0.257 : 0.183,
          g.stepCount % 2 ? 0.136 : -0.136,
        )
        break
      case 'leave':
        emit('lever', 0.28, 0)
        break
      case 'ring':
        place('ring', 0.45, e)
        break
      case 'lock':
        emit('lever', 0.34, 0)
        break
      case 'chime':
        emit('latch', 0.38, 0)
        break
      case 'phase':
        emit('lever', 0.46, 0)
        break
      case 'warning':
        place('notice', 0.55, g.eyes[Number(g.eyes[1].level > g.eyes[0].level)])
        break
      case 'caught':
        place(
          'close',
          0.77,
          g.eyes.find((eye) => eye.name === e.eye),
        )
        break
      case 'won':
        emit('dawn', 0.55, 0)
        break
    }
  }
  if (g.wind > 0 && g.wind % 15 === 2)
    emit('turn', 0.163 + 0.079 * Math.sin((g.wind * Math.PI) / 288), g.wind % 30 === 2 ? 0.13 : -0.13)
}

export function audio(plan) {
  let ctx, bus
  const buffers = new Map()
  let blocked = true
  function sync() {
    if (!ctx) return
    bus.gain.setTargetAtTime(blocked || !plan.prefs.sound ? 0 : 0.88, ctx.currentTime, 0.013)
  }
  function wake() {
    if (!plan.prefs.sound) {
      sync()
      return
    }
    if (!ctx) {
      try {
        ctx = new AudioContext()
        bus = ctx.createGain()
        bus.gain.value = 0
        bus.connect(ctx.destination)
      } catch {
        return
      }
    }
    blocked = false
    if (ctx.state === 'suspended') ctx.resume().catch(() => {})
    sync()
  }
  function play(id, gain, pan = 0) {
    if (!ctx || blocked || !plan.prefs.sound || ctx.state !== 'running') return
    if (!buffers.has(id)) {
      const data = soundData(id, ctx.sampleRate)
      const clip = ctx.createBuffer(1, data.length, ctx.sampleRate)
      clip.copyToChannel(data, 0)
      buffers.set(id, clip)
    }
    playMono(ctx, buffers.get(id), { gain, pan, bus })
  }
  return {
    wake,
    play,
    sync,
    hush() {
      blocked = true
      sync()
    },
  }
}
