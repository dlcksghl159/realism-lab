/**
 * Identify interchangeable resource names in a tiny allocation puzzle.
 * A ticket consumes exactly one item from its distinct acceptable bins.
 * Keep the first 'prefix' tickets in order and compare the rest as a multiset.
 * Pass prefix = 1 only when the question concerns the first choice under
 * complete information. Do not erase order if later decisions matter too.
 * Enumerates up to 5! renamings. Cache per distinct queue, outside a game loop.
 */
export function allocationKey(stock, tickets, prefix = tickets?.length) {
  if (
    !Array.isArray(stock) ||
    stock.length < 1 ||
    stock.length > 5 ||
    !Array.isArray(tickets) ||
    !Number.isInteger(prefix) ||
    prefix < 0 ||
    prefix > tickets.length
  )
    throw RangeError('Use 1–5 bins and a valid ordered prefix')
  for (const n of stock) if (!Number.isSafeInteger(n) || n < 0) throw RangeError('Invalid stock')
  for (const row of tickets) {
    if (!Array.isArray(row) || !row.length || new Set(row).size !== row.length)
      throw RangeError('Each ticket needs distinct acceptable bins')
    for (const k of row)
      if (!Number.isInteger(k) || k < 0 || k >= stock.length) throw RangeError('Invalid bin')
  }
  const n = stock.length,
    map = new Array(n),
    stockOrder = new Array(n)
  let key
  function visit(i, used) {
    if (i === n) {
      const letters = tickets.map((r) => r.reduce((s, old) => s | (1 << map[old]), 0).toString(32))
      const token =
        stockOrder.join(',') +
        ':' +
        letters.slice(0, prefix).join('') +
        '|' +
        letters.slice(prefix).sort().join('')
      if (key === undefined || token < key) key = token
      return
    }
    for (let k = 0; k < n; k++)
      if (!(used & (1 << k))) {
        map[i] = k
        stockOrder[k] = stock[i]
        visit(i + 1, used | (1 << k))
      }
  }
  visit(0, 0)
  return key
}

/**
 * Draw one family without replacement. Pass the returned history only when
 * the player commits the draw. Store the version of the catalog with it.
 * Uniform input in [0,1) yields equal probability per available family.
 */
export function drawFamily(keys, history, unit) {
  if (!Array.isArray(keys) || !keys.length || new Set(keys).size !== keys.length)
    throw RangeError('Expected a nonempty catalog of distinct keys')
  for (const k of keys) if (typeof k !== 'string' || !k.length) throw TypeError('Use nonempty strings')
  const present = new Set(keys)
  if (!Array.isArray(history) || new Set(history).size !== history.length)
    throw RangeError('History contains a repeated draw')
  for (const k of history) if (!present.has(k)) throw RangeError('Unknown entry in history')
  if (!Number.isFinite(unit) || unit < 0 || unit >= 1)
    throw RangeError('Use a draw from 0 inclusive to 1 exclusive')
  const fresh = history.length === keys.length
  const blocked = new Set(fresh ? (keys.length > 1 ? history.slice(-1) : []) : history)
  const choices = keys.filter((k) => !blocked.has(k))
  const key = choices[Math.floor(choices.length * unit)]
  return { key, history: fresh ? [key] : [...history, key] }
}
/**
 * Stress a design shortcut against a separate success criterion for one decision.
 * Supply every legal action once. Higher scores are preferred. Round to the
 * precision the rule actually uses before calling. A mixed tie is inconclusive.
 * Missing outcomes must be investigated separately, never marked as a loss.
 */
export function auditPreference(moves) {
  if (!Array.isArray(moves) || !moves.length) throw RangeError('Expected legal moves')
  const seen = new Set()
  const preferred = []
  const viable = []
  let best = -Infinity
  for (const move of moves) {
    const { id, score, wins } = move || {}
    if (
      !(Number.isSafeInteger(id) || (typeof id === 'string' && id.length)) ||
      seen.has(id) ||
      !Number.isFinite(score) ||
      typeof wins !== 'boolean'
    ) {
      throw TypeError('Expected unique IDs, finite scores and known win flags')
    }
    seen.add(id)
    if (wins) viable.push(id)
    if (score > best) {
      preferred.length = 0
      best = score
    }
    if (score === best) preferred.push(id)
  }
  const winning = new Set(viable)
  const hits = preferred.filter((id) => winning.has(id)).length
  const verdict = !viable.length
    ? 'unsolvable'
    : !hits
      ? 'fail'
      : hits === preferred.length
        ? 'pass'
        : 'tie'
  return { verdict, preferred, viable }
}
