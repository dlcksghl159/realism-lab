/** Strings run left to right. Index zero is nearest the engine.
 * This is the sole transfer rule for the miniature, diagram and solver.
 */
export const room = 4
export const wagons = 'amplbchf'
export const names = {
  a: 'Apples',
  m: 'Milk',
  p: 'Mail',
  l: 'Logs',
  b: 'Cider',
  c: 'Coal',
  h: 'Hay',
  f: 'Flowers',
}
export const lanes = ['A', 'B', 'C']
export const position = (rows) => rows.join('/')
export const read = (key) => key.split('/')
export function valid(rows, job) {
  if (
    !Array.isArray(rows) ||
    rows.length !== 3 ||
    !job ||
    !lanes[job.track] ||
    !Number.isInteger(job.track)
  )
    return false
  if (!Array.from(rows).every((r) => typeof r === 'string' && r.length <= room)) return false
  const text = rows.join('')
  if (!text.length || new Set(text).size !== text.length || ![...text].every((k) => wagons.includes(k)))
    return false
  if (
    typeof job.order !== 'string' ||
    !job.order.length ||
    job.order.length > room ||
    new Set(job.order).size !== job.order.length
  )
    return false
  if (![...job.order].every((k) => text.includes(k))) return false
  return !job.start || text.split('').sort().join('') === job.start.join('').split('').sort().join('')
}
export const solved = (rows, job) => rows[job.track] === job.order
// Codes are compact enough to replay and stable across language and control schemes.
export function code(from, to, n) {
  if (
    !Number.isInteger(from) ||
    from < 0 ||
    from >= 3 ||
    !Number.isInteger(to) ||
    to < 0 ||
    to >= 3 ||
    (n !== 1 && n !== 2)
  )
    return null
  return from * 6 + to * 2 + n - 1
}
export function decode(action) {
  if (!Number.isInteger(action) || action < 0 || action >= 18) return null
  return { from: Math.floor(action / 6), to: Math.floor((action % 6) / 2), n: (action % 2) + 1 }
}
export function inverse(action) {
  const fields = decode(action)
  return fields ? code(fields.to, fields.from, fields.n) : null
}
export function transfer(rows, action) {
  const intent = decode(action)
  if (!intent) return null
  const { from, to, n } = intent
  if (from === to || rows[from].length < n || rows[to].length + n > room) return null
  const next = rows.slice()
  next[to] = rows[from].slice(0, n) + rows[to]
  next[from] = rows[from].slice(n)
  return next
}
export function choices(rows, limit = 2) {
  const out = []
  for (let from = 0; from < 3; from++) {
    for (let to = 0; to < 3; to++) {
      if (from === to) continue
      const max = Math.min(limit, 2, rows[from].length, room - rows[to].length)
      for (let n = 1; n <= max; n++) out.push(code(from, to, n))
    }
  }
  return out
}
export function matches(rows, job) {
  const lane = rows[job.track]
  let k = 0
  while (k < job.order.length && lane.at(-k - 1) === job.order.at(-k - 1)) k++
  return k
}
export function describe(rows, action) {
  const { from, to, n } = decode(action)
  const list = [...rows[from].slice(0, n)].map((k) => names[k]).join(' and ')
  return `Move ${list} from ${lanes[from]} to ${lanes[to]}.`
}
