/** Work backwards from every solved position. A different crate never changes
 * capacity. Group all nonrequested crates only in the search key. */
import { distances } from '../../skills/realism-lab/scripts/puzzle.mjs'
import { position, read, transfer, choices, room } from './yard.mjs'
export function project(rows, order) {
  return rows.map((row) => [...row].map((id) => (order.includes(id) ? id : '.')).join(''))
}
export function goalKeys(track, order, count) {
  const other = count - order.length
  const goals = []
  for (let a = 0; a <= room; a++) {
    if (other - a < 0 || other - a > room) continue
    const board = ['.'.repeat(a), '.'.repeat(other - a)]
    board.splice(track, 0, order)
    goals.push(position(board))
  }
  return goals
}
export function distanceField(job, limit = 2) {
  const count = job.start.join('').length
  const goals = goalKeys(job.track, job.order, count)
  // Each legal transfer has an exact inverse. Distinguish this case from a directed graph.
  const field = distances(
    goals,
    (k) => {
      const rows = read(k)
      return choices(rows, limit).map((a) => position(transfer(rows, a)))
    },
    100000,
  )
  const distance = (rows) => field.get(position(project(rows, job.order))) ?? Infinity
  const first = (rows) => {
    const d = distance(rows)
    return !Number.isFinite(d) || d === 0
      ? []
      : choices(rows, limit).filter((a) => distance(transfer(rows, a)) === d - 1)
  }
  const route = (rows) => {
    if (!Number.isFinite(distance(rows))) return null
    const moves = []
    while (distance(rows)) {
      const a = first(rows)[0]
      moves.push(a)
      rows = transfer(rows, a)
    }
    return moves
  }
  return { field, distance, first, route }
}
