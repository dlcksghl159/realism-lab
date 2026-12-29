// Pre-declared garnish model. Every ticket costs exactly one stock unit.
export const tickets = ['A', 'B', 'C', 'AB', 'AC', 'BC']
export const kinds = ['A', 'B', 'C']
export const sets = [
  ['Counter', 4, [2, 1, 1]],
  ['Afternoon', 5, [2, 2, 1]],
  ['Evening', 6, [2, 2, 2]],
  ['Spare', 5, [2, 2, 2]],
]
export const displays = ['Now', 'Next', 'Singles', 'Next + singles', 'Ledger', 'Full']

export function* strings(n, head = []) {
  if (n === 0) yield head
  else for (const t of tickets) yield* strings(n - 1, head.concat(t))
}

export function actions({ queue, stock }) {
  return kinds.filter((k, i) => stock[i] > 0 && queue[0].includes(k))
}
export function advance({ queue, stock }, k) {
  const next = stock.slice()
  next[kinds.indexOf(k)]--
  return { queue: queue.slice(1), stock: next }
}
export const outcome = ({ queue }) => (queue.length === 0 ? true : null)

export function feasible(state) {
  return !state.queue.length || actions(state).some((k) => feasible(advance(state, k)))
}

export function greedy(state) {
  while (state.queue.length) {
    const choices = actions(state)
    if (!choices.length) return false
    const cost = (k) => state.stock[kinds.indexOf(k)]
    state = advance(state, choices.sort((a, b) => cost(b) - cost(a))[0])
  }
  return true
}

export function screen(display) {
  if (!displays.includes(display)) throw RangeError(display)
  return ({ queue, stock }) => {
    const counters = (what) => what.map((t) => queue.slice(1).filter((u) => t === u).length).join(',')
    const base = queue.length + '/' + stock.join(',') + '/' + queue[0] + '/'
    const first = queue[1] ?? '-'
    switch (display) {
      case 'Now':
        return base
      case 'Next':
        return base + first
      case 'Singles':
        return base + counters(kinds)
      case 'Next + singles':
        return base + first + '/' + counters(kinds)
      case 'Ledger':
        return base + counters(tickets)
      case 'Full':
        return base + queue.slice(1).join(',')
    }
  }
}
