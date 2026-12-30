/**
 * Enumerate every smallest set of replays covering every observed pair of levels.
 * Supply a complete list of legal rows. Results are zero-based row indices.
 * This offline search is deliberately small. No timing or quality scores enter it.
 */
export function settingPairs(rows, required = []) {
  if (!Array.isArray(rows) || rows.length < 1 || rows.length > 16)
    throw RangeError('Supply 1 to 16 legal rows')
  const n = rows[0]?.length
  if (!Number.isInteger(n) || n < 2 || n > 8) throw RangeError('Supply 2 to 8 factors')
  const levels = new Map()
  const unique = new Set()
  const needs = []
  let all = 0n
  for (const row of rows) {
    if (!Array.isArray(row) || row.length !== n) throw TypeError('Each row needs the same factors')
    for (const level of row)
      if (typeof level !== 'string' || !level.trim())
        throw TypeError('Use nonempty strings for each level')
    const key = JSON.stringify(row)
    if (unique.has(key)) throw RangeError('Duplicate row')
    unique.add(key)
    let bits = 0n
    for (let i = 0; i < n; i++)
      for (let j = i + 1; j < n; j++) {
        const k = JSON.stringify([i, row[i], j, row[j]])
        if (!levels.has(k)) levels.set(k, 1n << BigInt(levels.size))
        bits |= levels.get(k)
      }
    needs.push(bits)
    all |= bits
  }
  if (!Array.isArray(required)) throw TypeError('Use an array of required row indices')
  const chosen = Array.from(new Set(required)).sort((a, b) => a - b)
  if (chosen.some((i) => !Number.isInteger(i) || i < 0 || i >= rows.length))
    throw RangeError('Unknown required row')
  const remaining = Array.from(rows.keys()).filter((i) => !chosen.includes(i))
  const start = chosen.reduce((bits, i) => bits | needs[i], 0n)
  const suffix = [...remaining.map((i) => needs[i]), 0n]
  for (let i = remaining.length - 1; i >= 0; i--) suffix[i] |= suffix[i + 1]
  const sets = []
  function visit(from, left, bits) {
    if (!left) {
      if (bits === all) sets.push([...chosen].sort((a, b) => a - b))
      return
    }
    if ((bits | suffix[from]) !== all) return
    for (let i = from; i <= remaining.length - left; i++) {
      const next = remaining[i]
      chosen.push(next)
      visit(i + 1, left - 1, bits | needs[next])
      chosen.pop()
    }
  }
  for (let extra = 0; extra <= remaining.length && !sets.length; extra++) visit(0, extra, start)
  return { pairs: levels.size, size: sets[0].length, sets }
}
