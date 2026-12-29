import { checkStock } from '../../skills/realism-lab/scripts/stock.mjs'
import { length } from './ritual.mjs'

export const leaves = ['Yuja', 'Bloom', 'Mint']
export const garnishes = ['yuja', 'bloom', 'mint']
export const details = ['A slice of Korean citrus', 'A chrysanthemum flower', 'A sprig of peppermint']

// Portrait, name, trade and a response for each of the three garnishes.
export const visitors = [
  [
    'rabbit',
    'Bori',
    'Letter carrier',
    [
      'My whole satchel smells of citrus. Even the post will arrive in a good mood.',
      'I’ll press a petal into the letter for my sister.',
      'A cool breeze for the uphill walk. Just what I needed.',
    ],
  ],
  [
    'cat',
    'Nabi',
    'Sign painter',
    [
      'I’ve been mixing that exact shade of orange for the ferry sign.',
      'White on gold. There’s the border for my new sign.',
      'That leaf would make a fine little boat on the corner of a map.',
    ],
  ],
  [
    'bear',
    'Duru',
    'Baker',
    [
      'Save me a little peel. I’ll fold it into tomorrow’s buns.',
      'The whole cup smells like the lane behind the bakery.',
      'I’d forgotten how quiet the world gets when the oven is off.',
    ],
  ],
  [
    'fox',
    'Sol',
    'Lantern maker',
    [
      'Hold the slice to the window. That’s how thin the paper should be.',
      'A lantern with a hundred folded petals. I think I know how to make it.',
      'One green lantern for the end of the pier. That will be our meeting place.',
    ],
  ],
  [
    'bird',
    'Haru',
    'Ferry pilot',
    [
      'Just like the orchard upriver. I’ll take the long way home.',
      'The petals turn in a circle like boats at the bend.',
      'I can almost hear the reeds by the landing.',
    ],
  ],
  [
    'deer',
    'Yeon',
    'Gardener',
    [
      'The little tree on the hill finally has fruit this year.',
      'I planted the first of those flowers the day the ferry opened.',
      'There’s room for a patch of mint right outside your door.',
    ],
  ],
]

const parts = (s) => s.split(' ').map((item) => [...item].map((c) => 'ABC'.indexOf(c)))
function table(name, stock, orders, guests, stamp, letter) {
  return { name, stock, queue: parts(orders), guests, stamp, letter }
}

// Keep the first three requests of the opening pair identical on purpose.
export const days = [
  table(
    'First post',
    [2, 1, 1],
    'AB A C BC',
    [0, 1, 2, 3],
    'A paper invitation',
    'Bori left an envelope beneath the saucer. Inside is an invitation to light a lantern on the pier.',
  ),
  table(
    'Second delivery',
    [2, 1, 1],
    'AB A C AC',
    [0, 1, 2, 3],
    'A painted arrow',
    'Nabi paints a tiny arrow on the door. It points past the bakery and down to the water.',
  ),
  table(
    'Across the river',
    [2, 2, 1],
    'AC BC AB B AC',
    [4, 0, 5, 2, 1],
    'A ferry token',
    'Haru saves you a seat on the last crossing. The first lanterns are already afloat.',
  ),
  table(
    'Lantern night',
    [2, 2, 2],
    'AC BC AB C BC A',
    [5, 3, 4, 0, 2, 1],
    'A lantern for the house',
    'Six familiar faces wait on the pier. They have made one extra lantern to hang above your door.',
  ),
]

export const names = (indices) => indices.map((i) => leaves[i]).join(' or ')
export function paths(deal, stock = deal.stock, n = 0) {
  if (n === deal.queue.length) return [[]]
  const all = []
  for (const i of deal.queue[n]) {
    if (!stock[i]) continue
    const left = stock.slice()
    left[i]--
    for (const rest of paths(deal, left, n + 1)) all.push([i, ...rest])
  }
  return all
}

export function shuffle(seed) {
  if (!Number.isInteger(seed) || seed < 1 || seed > 999999)
    throw RangeError('Use a table number from 1 to 999999')
  let x = seed
  const next = (n) => {
    x = (x * 48271) % 2147483647
    return Math.floor((x * n) / 2147483647)
  }
  const pool = parts('AB BC AC AB BC AC A B C')
  for (let round = 0; round < 500; round++) {
    const queue = Array.from({ length: 6 }, () => pool[next(pool.length)])
    const deal = { name: 'Table ' + seed, seed, stock: [2, 2, 2], queue }
    const ways = paths(deal)
    if (
      !ways.length ||
      ways.length > 4 ||
      queue[0].length !== 2 ||
      queue.filter((t) => t.length === 2).length < 4
    )
      continue
    // Include at least one locally valid opening that would strand a later guest.
    if (new Set(ways.map((w) => w[0])).size > 1) continue
    const guests = [0, 1, 2, 3, 4, 5]
    for (let i = 5; i > 0; i--) {
      const j = next(i + 1)
      ;[guests[i], guests[j]] = [guests[j], guests[i]]
    }
    return {
      ...deal,
      guests,
      stamp: 'An open table',
      letter: 'The kettle goes back on the stove. A fresh page waits in the order book.',
    }
  }
  // Preserve the forced opening even at the bounded search limit.
  return { ...days[3], queue: parts('AB A C BC BC A'), name: 'Table ' + seed, seed }
}

export function ticket(s, n = current(s)) {
  const [animal, name, trade, reply] = visitors[s.deal.guests[n]]
  const wants = s.deal.queue[n]
  return { animal, name, trade, wants, request: names(wants), reply }
}

export const current = (s) => (s.phase === 'order' ? s.log.length : s.log.length - 1)
export function remaining(s) {
  const stock = s.deal.stock.slice()
  for (const item of s.log) stock[item]--
  return stock
}
const firstChoice = (s) => ticket(s).wants.find((k) => remaining(s)[k] > 0)
export function begin(deal = days[0]) {
  const s = { deal, log: [], pick: 0, phase: 'order', flow: 0, seenHint: false }
  s.pick = firstChoice(s)
  return s
}
export function choose(s, k) {
  if (s.phase !== 'order' || !Number.isInteger(k) || k < 0 || k > 2) return s
  return { ...s, pick: k }
}
export function blocked(s) {
  if (s.phase !== 'order') return ''
  const who = ticket(s)
  if (!who.wants.includes(s.pick)) return who.name + ' asked for ' + who.request + '.'
  if (!remaining(s)[s.pick]) return 'No ' + leaves[s.pick] + ' left. Try another garnish.'
  return ''
}
export function serve(s) {
  if (s.phase !== 'order' || blocked(s)) return s
  return { ...s, phase: 'pour', flow: 0, log: s.log.concat(s.pick) }
}
export function forecast(s) {
  return checkStock(remaining(s), s.deal.queue.slice(s.log.length))
}
export function step(s, seconds) {
  if (s.phase !== 'pour' || !Number.isFinite(seconds) || seconds < 0) return s
  const flow = Math.min(length, s.flow + seconds)
  if (flow < length) return { ...s, flow }
  return {
    ...s,
    flow,
    phase: s.log.length === s.deal.queue.length ? 'won' : forecast(s).possible ? 'thanks' : 'short',
  }
}
export function next(s) {
  if (s.phase === 'pour') return step(s, length)
  if (s.phase !== 'thanks') return s
  const out = { ...s, phase: 'order', flow: 0 }
  return choose(out, firstChoice(out))
}
export function undo(s) {
  if (!s.log.length) return s
  return { ...s, phase: 'order', flow: 0, pick: s.log.at(-1), log: s.log.slice(0, -1) }
}
export function shortage(s) {
  const { short } = forecast(s)
  if (!short) return ''
  const stock = short.bins.map((k) => leaves[k]).join(' and ')
  const n = short.need
  const group = s.deal.queue
    .slice(s.log.length)
    .map((r, j) => (r.every((k) => short.bins.includes(k)) ? ticket(s, s.log.length + j).name : null))
    .filter(Boolean)
  const who = n === 1 ? group[0] : n === 2 ? group.join(' and ') : n + ' guests'
  if (short.bins.length === 1)
    return who + (n === 1 ? ' needs ' : ' need ') + stock + '. You have ' + short.supply + ' left.'
  const options = names(short.bins)
  return (
    who +
    (n === 1 ? ' needs ' : ' need ') +
    options +
    '. ' +
    (short.supply
      ? 'Only ' + short.supply + ' serving' + (short.supply === 1 ? '' : 's') + ' left for ' + n + '.'
      : 'You have none left.')
  )
}
export function advice(s) {
  if (s.phase !== 'order') return ''
  const opts = ticket(s).wants.filter((k) => remaining(s)[k] > 0)
  const safe = opts.filter((k) => forecast(serve(choose(s, k))).possible)
  if (safe.length === 2) return 'Either garnish works. Enough will remain for everyone.'
  const other = opts.find((k) => !safe.includes(k))
  if (other === undefined) return 'Use ' + leaves[safe[0]] + '. It’s the only available match.'
  return (
    'Use ' +
    leaves[safe[0]] +
    '. Here’s what happens if you pick ' +
    leaves[other] +
    '. ' +
    shortage(serve(choose(s, other)))
  )
}
