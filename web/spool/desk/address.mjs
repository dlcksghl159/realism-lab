import { offset, placed, radius, side, turn } from './carry.mjs'

export const defaults = () => ({
  view: '3d', mode: 'grip', lift: 12, angle: 25, contact: true, cast: true,
  guides: true, approach: 'reserve', method: 'both',
})
const choose = (values, text) => values.includes(text) ? text : values[0]
const number = (s, d, lo, hi) => /^-?\d+$/.test(s) && +s >= lo && +s <= hi ? +s : d
const strip = n => Math.abs(n) < 1e-11 ? '0' : n.toFixed(11).replace(/\.?0+$/, '')
function vector(s, n) {
  if (!s || s.length > 135) return null
  const a = s.split(',')
  if (a.length !== n || !a.every(x => /^-?\d+(\.\d+)?$/.test(x) && Number.isFinite(+x))) return null
  return a.map(Number)
}

export function unpack(hash, languages) {
  const [tag, view, mode, h, a, effects, approach, method, seat, pick, controls] =
    hash.replace(/^#/, '').slice(0, 360).split('/')
  const language = languages.find(x => x.toLowerCase() === tag?.toLowerCase()) || 'en'
  const options = defaults()
  options.view = choose(['3d', '2d'], view)
  options.mode = choose(['grip', 'center'], mode)
  if (h === 'turn') return { language, options, foot: placed(-42, 0, 0), trial: true }
  options.lift = number(h, options.lift, 0, 20)
  options.angle = number(a, options.angle, -180, 180)
  if (/^[01]{3}$/.test(effects)) {
    ;[options.contact, options.cast, options.guides] = [...effects].map(b => b === '1')
  }
  options.approach = choose(['reserve', 'distance', 'hover', 'seat'], approach)
  options.method = choose(['both', 'tap', 'drag'], method)

  const [x, z, deg] = vector(seat, 3) || [-42, 0, 0]
  const foot = Math.abs(deg) < 360 && Number.isInteger(deg) &&
    offset({ x, z }, side({ x })) <= radius + 1e-9
    ? placed(x, z, deg * turn)
    : placed(-42, 0, 0)
  const data = vector(pick, 5)
  let hold = null
  if (data) {
    const [gx, gy, gz, u, v] = data
    if (Math.hypot(gx, gz) <= 12.001 && gy >= 0 && gy <= 26.5 &&
        Math.abs(u) <= 100 && Math.abs(v) <= 80) {
      hold = {
        grip: { x: gx, y: gy, z: gz }, u, v,
        kind: controls === 'keys' ? 'keys' : 'tap', prepared: controls === 'turn',
      }
    }
  }
  return { language, options, foot, hold }
}

// A still hold uses scene coordinates and a fixed local grip. A live press,
// its pointer id and a sequence of player movements never go into a link.
export function pack(language, options, foot, hold) {
  const { view, mode, lift, angle, contact, cast, guides, approach, method } = options
  const effects = [contact, cast, guides].map(Number).join('')
  const route = [language, view, mode, lift, angle, effects, approach, method,
    [foot.x, foot.z, Math.round(foot.yaw / turn)].map(strip).join(',')]
  if (hold) {
    const { grip, u, v } = hold
    route.push([grip.x, grip.y, grip.z, u, v].map(strip).join(','))
    if (hold.kind === 'keys') route.push('keys')
    else if (hold.prepared) route.push('turn')
  }
  return '#' + route.join('/')
}
