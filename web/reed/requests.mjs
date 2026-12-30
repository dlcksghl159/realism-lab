import english from './field/en.json' with { type: 'json' }
import saved from './legacy.json' with { type: 'json' }

// One exposure can fill one entry. Shots may be collected in any order.
export const assignments = [
  {
    key: 'portrait',
    name: english.portrait,
    brief: english.portraitBrief,
    seek: 0.65,
  },
  {
    key: 'flight',
    name: english.flight,
    brief: english.flightBrief,
    seek: 7.52,
  },
  {
    key: 'landing',
    name: english.landing,
    brief: english.landingBrief,
    seek: 9.69,
  },
  {
    key: 'splash',
    name: english.splash,
    brief: english.splashBrief,
    seek: 7.89,
    extra: true,
  },
]
export const goalCount = assignments.filter((a) => !a.extra).length
export const entry = (key) => assignments.find((a) => a.key === key)
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)
const visible = (p, threshold) =>
  p.framed && p.pixels >= 2 && p.fraction >= threshold && p.clear >= 0.56
// v0.17 journals contained English descriptions. Freeze the original pairs
// separately from editable copy. Two underwater failures shared a heading.
export const outcomes = [
  'outside',
  'submerged',
  'blink',
  'dipping',
  'reeds',
  'cropped',
  'hidden',
  'splash',
  'wing',
  'partial',
  'small',
  'flight',
  'folded',
  'feetHidden',
  'far',
  'landing',
  'bill',
  'closer',
  'turned',
  'portrait',
  'water',
  'beats',
]
export function verdict(shot) {
  if (outcomes.includes(shot.code)) return shot.code
  if (entry(shot.key)) return shot.key
  return (
    outcomes.find((id) => saved[id]?.[0] === shot.headline && saved[id]?.[1] === shot.hint) ?? null
  )
}

function result(code) {
  const key = entry(code)?.key ?? null
  return { key, code, headline: english[code], hint: english[code + 'Hint'] }
}

export function evaluate(state, m, goal) {
  const eye = m[m.eye]
  if (!m.a.inside && !m.b.inside) return result('outside')
  if (state.action === 'dive' && !(m.a.pixels || m.b.pixels)) return result('submerged')
  if (state.blink > 0.47) return result('blink')
  if (!visible(eye, 0.21)) {
    if (state.action === 'dive') return result('dipping')
    if (m.a.clear < 0.56 && m.b.clear < 0.56 && (m.a.pixels || m.b.pixels)) return result('reeds')
    if (!m.a.framed && !m.b.framed) return result('cropped')
    return result('hidden')
  }
  const short = Math.min(m.width, m.height)
  const size = (eye.r * 2) / short
  const bill = m.bill.framed && visible(m.tip, 0.12)
  const touching = state.grounded && state.action === 'landing'
  const water = (state.t >= 0.146 && state.t <= 0.211) || (state.t >= 0.325 && state.t <= 0.435)
  const flight = !state.grounded && state.spread >= 0.66
  const atRest = state.grounded && !touching
  const tips = [m.left, m.right]
  const extended = tips.some((p) => visible(p, 0.092) && dist(p, m.center) > eye.r * 12.5)
  if (water && bill && size >= 0.009 && (goal === 'splash' || !flight || !extended))
    return result('splash')
  if (flight) {
    if (!extended) return result('wing')
    if (!m.center.framed) return result('partial')
    if (size < 0.0072) return result('small')
    return result('flight')
  }
  if (touching) {
    if (state.spread < 0.27) return result('folded')
    if (!visible(m.legs, 0.045)) return result('feetHidden')
    if (size < 0.013) return result('far')
    return result('landing')
  }
  if (atRest) {
    if (!bill) return result('bill')
    if (size < 0.025) return result('closer')
    if (dist(eye, m.bill) < eye.r * 8.7) return result('turned')
    return result('portrait')
  }
  if (water) return result('water')
  return result('beats')
}

export function prompt(state, goal, words = english) {
  const { t, action } = state
  if (goal === 'portrait') return state.grounded ? words.frameBill : words.waitPerch
  if (goal === 'splash')
    return action === 'ready'
      ? words.lookLeft
      : t >= 0.1 && t <= 0.43
        ? words.atWater
        : words.follow
  if (goal === 'flight') {
    if (action === 'ready') return words.soon
    if (!state.grounded) return state.spread > 0.66 ? words.lookTip : words.openWings
    return words.wider
  }
  if (goal === 'landing') {
    if (action === 'landing')
      return state.grounded ? (state.spread < 0.27 ? words.earlier : words.feet) : words.almost
    if (!state.grounded) return words.returnPerch
    return words.waitReturn
  }
  return words.free
}
