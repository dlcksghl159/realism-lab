/** Persist the committed cups. Rebuild the table by replaying legal choices. */
import { days, shuffle, begin, choose, serve, next, step, blocked } from './orders.mjs'
import { length } from './ritual.mjs'
export const key = 'yuja-house-v1'
export function save(s, opts, stamps, recent = [], pages = []) {
  return JSON.stringify({
    day: days.indexOf(s.deal) + 1,
    seed: s.deal.seed,
    orders: s.log,
    ready: s.phase === 'order',
    pick: s.pick,
    seenHint: s.seenHint,
    read: opts.read,
    shortcuts: opts.shortcuts,
    contrast: opts.contrast,
    still: opts.still,
    fixed: opts.fixed,
    fast: opts.fast,
    clues: opts.clues,
    stamps: [...stamps],
    recent,
    pages,
  })
}
export function restore(raw, reduced) {
  const defaults = {
    fixed: reduced,
    fast: false,
    still: false,
    contrast: false,
    shortcuts: true,
    read: false,
    clues: 'full',
    sound: false,
    pad: false,
  }
  const empty = { s: begin(), opts: defaults, stamps: new Set() }
  if (!raw) return empty
  try {
    const d = JSON.parse(raw)
    const opts = {
      ...defaults,
      fixed: reduced || d.fixed === true,
      fast: d.fast === true,
      contrast: d.contrast === true,
      shortcuts: d.shortcuts !== false,
      read: d.read === true,
      still: d.still === true,
      clues: ['full', 'next', 'covered'].includes(d.clues) ? d.clues : 'full',
    }
    const stamps = new Set(d.stamps.filter((k) => Number.isInteger(k) && k >= 1 && k <= days.length))
    const deal = d.seed ? shuffle(d.seed) : Number.isInteger(d.day) && days[d.day - 1]
    if (!deal || !Array.isArray(d.orders) || d.orders.length > deal.queue.length) return empty
    let s = begin(deal)
    for (let i = 0; i < d.orders.length; i++) {
      const k = d.orders[i]
      if (s.phase !== 'order' || !Number.isInteger(k) || k < 0 || k > 2) return empty
      s = choose(s, k)
      if (blocked(s)) return empty
      s = step(serve(s), length)
      if (i < d.orders.length - 1 || d.ready) s = next(s)
    }
    if (s.phase === 'won' && days.includes(deal)) stamps.add(1 + days.indexOf(deal))
    s = choose({ ...s, seenHint: d.seenHint === true }, d.pick)
    return { s, opts, stamps, recent: d.recent, pages: d.pages }
  } catch {
    return empty
  }
}
