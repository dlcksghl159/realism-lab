/** Discover positions, including non-obvious counterexamples. */
import { choices, transfer, read, matches, decode } from '../../web/line/yard.mjs'
import { distanceField } from '../../web/line/solve.mjs'
export function survey(count, size, track = 0, report = false) {
  const job = { start: ['?'.repeat(count)], order: 'abcd'.slice(0, size), track }
  const duo = distanceField(job),
    one = distanceField(job, 1)
  const dist = [],
    rows = []
  let lock = 0,
    pair = 0,
    better = 0
  for (const [k, d] of duo.field) {
    const board = read(k)
    const moves = choices(board),
      wins = duo.first(board)
    const gains = moves.map((a) => matches(transfer(board, a), job)),
      suffix = matches(board, job)
    const safest = Math.max(...gains)
    const safe = moves.filter((a, i) => gains[i] === safest)
    const l = one.distance(board)
    const must = d > 0 && wins.every((a) => matches(transfer(board, a), job) < suffix)
    const next = must || (d > 0 && safest > suffix && wins.every((a) => !safe.includes(a)))
    if (next) lock++
    if (!Number.isFinite(l)) pair++
    if (l > d) better++
    dist[d] = (dist[d] || 0) + 1
    rows.push({
      k,
      d,
      l,
      suffix,
      n: moves.length,
      best: wins.length,
      wins,
      safest,
      must,
      next,
      onlyPair: wins.length && wins.every((m) => decode(m).n === 2),
      order: board[track],
      empty: board.map((r) => 4 - r.length),
    })
  }
  if (report)
    console.log(
      [count, size, duo.field.size, dist.length - 1, lock, pair, better].join(' '),
      dist.join('/'),
    )
  return { rows, job, duo, one }
}
if (process.argv.includes('--print')) {
  console.log('count size reachable max-depth greedy-failure pair-only pair-benefit histogram')
  for (let count = 3; count <= 9; count++)
    for (let size = 2; size <= Math.min(count, 4); size++) survey(count, size, 0, true)
}
