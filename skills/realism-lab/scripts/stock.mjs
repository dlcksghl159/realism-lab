/**
 * Can each pending request get one acceptable unit? One to twelve stock bins.
 * A request is a nonempty array of distinct zero-based bin indices.
 * spare[i] is safe to remove from i in isolation. Never add these allowances.
 * After a bundle or a new order, check again. No priorities or time constraints.
 */
export function checkStock(stock, requests) {
  if (!Array.isArray(stock) || !stock.length || stock.length > 12 || !Array.isArray(requests))
    throw TypeError('Expected 1 to 12 stock bins and a list of requests')
  let total = 0
  for (const count of stock) {
    if (!Number.isSafeInteger(count) || count < 0 || !Number.isSafeInteger((total += count)))
      throw TypeError('Stock counts and their sum must be safe nonnegative integers')
  }
  const n = stock.length
  const need = new Float64Array(1 << n)
  for (const options of requests) {
    if (!Array.isArray(options) || !options.length) throw TypeError('Request needs at least one option')
    let mask = 0
    for (const bin of options) {
      if (!Number.isInteger(bin) || bin < 0 || bin >= n || mask & (1 << bin))
        throw TypeError('Expected distinct valid bin indices')
      mask |= 1 << bin
    }
    need[mask]++
  }
  // Sum all subsets. Now need[S] counts tickets whose every option lies in S.
  for (let bit = 1; bit < need.length; bit <<= 1) {
    for (let mask = 1; mask < need.length; mask++) {
      if (mask & bit) need[mask] += need[mask ^ bit]
    }
  }
  const limits = Array(n).fill(null)
  let short = null
  const tighter = (row, best) =>
    best === null ||
    row.slack < best.slack ||
    (row.slack === best.slack && row.bins.length < best.bins.length)
  for (let mask = 1; mask < need.length; mask++) {
    const bins = []
    let supply = 0
    for (let i = 0; i < n; i++)
      if (mask & (1 << i)) {
        bins.push(i)
        supply += stock[i]
      }
    const row = { bins, supply, need: need[mask], slack: supply - need[mask] }
    if (row.slack < 0 && tighter(row, short)) short = row
    for (const i of bins) if (tighter(row, limits[i])) limits[i] = row
  }
  return { possible: !short, short, limits, spare: short ? null : limits.map((t) => t.slack) }
}
