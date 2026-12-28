import { layouts } from '../../studies/choice/layouts.mjs'
import { evaluator, probes } from '../../studies/choice/probes.mjs'

// These are addresses into the published challenge. Use the full double precision coordinates.
const bookmarks = {
  pins: [
    ['K', 127.869, 132.696],
    ['F', 186.027, 115.184],
    ['blank', 180.5, 174.5],
    ['K', 132.184, 151.173],
  ],
  slots: [
    ['I', 190.029, 125.971],
    ['C', 171.4, 31],
    ['blank', 184.5, 142.5],
    ['D', 234.584, 77.173],
  ],
  tilt: [
    ['R', 178.132, 131.108],
    ['R', 178.132, 163.108],
    ['blank', 184.5, 130.5],
    ['M', 188.726, 131.45],
  ],
}
export const scenes = layouts()
const cache = {}
export function setup(k) {
  if (cache[k]) return cache[k]
  const list = scenes[k]
  const { rows } = probes(list)
  const active = list.filter((t) => t.id !== null)
  const reverse = list.map((t) => (t.id === null ? t : active.pop()))
  const normal = evaluator(list),
    reversed = evaluator(reverse)
  const cases = bookmarks[k].map(([wanted, u, v]) => {
    const row = rows.find(({ x, y, intent }) => intent === wanted && Math.hypot(x - u, y - v) < 0.001)
    if (!row) throw Error('Sample not in study')
    return row
  })
  return (cache[k] = { list, normal, reversed, cases })
}
export const rules = ['first-16', 'direct', 'centre-16', 'lead8-16']
export const scenesText = { pins: 'map', slots: 'field pack', tilt: 'board' }
export function headline(pt, pick) {
  if (pt.intent === 'blank') return 'You meant to cancel.'
  if (pt.intent)
    return pick.distance === 0 && pick.id === pt.intent
      ? `You tapped ${pt.intent}.`
      : `You aimed for ${pt.intent}.`
  if (pick.distance !== 0) return 'You hit a gap.'
  return pick.id === null ? 'A control blocks this tap.' : `You tapped ${pick.id}.`
}
export function explain(rule, hit, pt) {
  const { pick, decisions } = hit
  const target = decisions[rule],
    direct = pick.distance === 0,
    which = pick.id
  const gap = (n) => (Math.round(n * 10) / 10).toFixed(1)
  const empty = pt.intent === 'blank'
  if (direct && which === null)
    return 'This surface consumes the tap. All four rules leave the items behind it alone.'
  if (rule === 'first-16') {
    if (direct && target !== which)
      return target
        ? `${target} opens instead. Its 16 px reach covers your tap, and the game checks it before ${which}.`
        : 'A nearby blocker gets checked first. It swallows a direct hit.'
    if (!target)
      return pick.distance <= 16 + 1e-9
        ? 'The first shape within reach is a blocker. Nothing opens.'
        : 'Nothing is within 16 px. The tap stays empty.'
    if (direct)
      return `${target} opens. It gets checked before any other shape in reach. Try changing the order.`
    return `${target} opens. It is the first shape within 16 px, even if another is closer.`
  }
  if (direct)
    return `${target} opens. A hit on the visible surface takes priority over help from a neighbour.`
  if (rule === 'direct')
    return empty
      ? 'Nothing opens. The game can still use the gap to close a panel.'
      : `No target. The nearest surface is ${gap(pick.distance)} px away. A miss can be a deliberate action.`
  if (pick.distance > 16 + 1e-9)
    return `The nearest edge is ${gap(pick.distance)} px away, beyond the 16 px reach. Nothing opens.`
  if (rule === 'centre-16')
    return target
      ? `${target} opens. Of the shapes in reach, its centre is closest.` +
          (empty ? ' The empty tap is lost.' : '')
      : 'A blocker or a tie wins the comparison. Nothing opens.'
  if (which === null) return 'A blocked edge is closest. This tap does not reach any item.'
  if (target)
    return (
      `${target} opens. Its edge is ${gap(pick.distance)} px away, over 8 px closer than the next one.` +
      (empty ? ' The empty tap is lost.' : '')
    )
  const lead = pick.next - pick.distance
  if (lead < 1e-9) return 'Two edges are equally close. Neither item opens.'
  return `No target. ${which} leads by ${gap(lead)} px. The rule needs a lead over 8 px to commit.`
}
