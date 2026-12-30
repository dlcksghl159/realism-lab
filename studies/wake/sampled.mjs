// Pilot peak button. Keep the local refinement around the highest grid
// samples and the cut just before each event. 'edge' adds the loop boundary.
export function previous(deck, events, edge) {
  const value = (t) => deck.read(t)[0]
  const { curve, rate } = deck
  let max = Math.max(...curve.map((e) => e[0]))
  function probe(t) {
    const score = value(t)
    max = Math.max(max, score)
    return score
  }
  for (let i = 0; i < curve.length; i++) {
    const v = curve[i][0]
    if (
      v < 0.000001 ||
      v < curve[(i + 1) % curve.length][0] ||
      v <= curve[(i + curve.length - 1) % curve.length][0]
    )
      continue
    let lo = Math.max(0, i - 1) / rate,
      hi = (i + 1) / rate
    for (let j = 0; j < 12; j++) {
      const a = lo + (hi - lo) / 3,
        b = hi - (hi - lo) / 3
      if (probe(a) > probe(b)) hi = b
      else lo = a
    }
  }
  for (const [t] of events) probe(Math.max(0, t - 0.000001))
  if (edge) {
    probe(8)
    probe(8 - 0.000001)
  }
  return max
}
