/**
 * Pick a minimum-size list of game captures for a small set of competing defects.
 * Each row has a name, controlsAgree, detects (one boolean per candidate),
 * and different (directly observed pairs of zero-based candidate indices).
 * Only include a detection when every valid control supports it.
 * Every capture costs one. No independence, probability or visibility assumption.
 * Returns three plans, exact counts as decimal strings and the gaps in the evidence.
 */
export function chooseMoments(names, rows) {
  const strings = (list) =>
    Array.isArray(list) &&
    new Set(list).size === list.length &&
    Array.from(list).every((s) => typeof s === 'string' && s.trim().length > 0)
  if (!strings(names) || names.length < 1 || names.length > 5)
    throw RangeError('Name one to five distinct candidate faults')
  if (!Array.isArray(rows) || !strings(Array.from(rows, (x) => x?.name)))
    throw TypeError('Give each capture a distinct name')
  const pairs = []
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) pairs.push([i, j])
  const index = names.map((_, i) => i)
  const requirements = [...index.map((i) => [names[i]]), ...pairs.map(([i, j]) => [names[i], names[j]])]
  const mask = (bits) => bits.reduce((v, bit, i) => v | (Number(bit) << i), 0)
  const excluded = []
  const needed = rows.map(({ name, controlsAgree, detects, different }) => {
    if (
      typeof controlsAgree !== 'boolean' ||
      !Array.isArray(detects) ||
      detects.length !== names.length ||
      !Array.from(detects).every((v) => typeof v === 'boolean') ||
      !Array.isArray(different)
    )
      throw TypeError('Expected boolean controlsAgree, detection flags and different pairs')
    const direct = pairs.map(() => false)
    for (const pair of different) {
      if (!Array.isArray(pair) || pair.length !== 2) throw TypeError('Expected two indices')
      const [a, b] = pair
      const i = pairs.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))
      if (i < 0 || direct[i]) throw RangeError('Unknown or duplicate pair')
      direct[i] = true
    }
    if (!controlsAgree) {
      excluded.push(name)
      return { detect: 0, flags: 0, images: 0 }
    }
    const bits = pairs.map(([i, j]) => detects[i] !== detects[j])
    return {
      detect: mask(detects),
      flags: mask([...detects, ...bits]),
      images: mask([...detects, ...direct]),
    }
  })
  function earlier(a, b) {
    for (let k = 0; k < a.length; k++) if (a[k] !== b[k]) return a[k] < b[k]
    return false
  }
  function solve(key) {
    const n = key === 'detect' ? names.length : requirements.length
    const full = (1 << n) - 1
    const possible = needed.reduce((a, b) => a | b[key], 0)
    if (possible !== full) {
      const missing = requirements.slice(0, n).filter((_, i) => !(possible & (1 << i)))
      return { chosen: null, ways: '0', missing }
    }
    // A minimum prefix for a given set of witnessed pairs dominates all longer prefixes.
    const best = new Map([[0, { visits: [], ways: 1n }]])
    for (let i = 0; i < needed.length; i++) {
      const adds = needed[i][key]
      if (!adds) continue
      for (const [before, prev] of [...best]) {
        const after = before | adds
        if (after === before) continue
        const kept = best.get(after)
        const visits = [...prev.visits, i]
        if (!kept || kept.visits.length > visits.length) best.set(after, { visits, ways: prev.ways })
        else if (kept.visits.length === visits.length) {
          best.set(after, {
            visits: earlier(visits, kept.visits) ? visits : kept.visits,
            ways: kept.ways + prev.ways,
          })
        }
      }
    }
    const { visits, ways } = best.get(full)
    return { chosen: visits.map((i) => rows[i].name), ways: String(ways), missing: [] }
  }
  return { detect: solve('detect'), flags: solve('flags'), images: solve('images'), excluded }
}
