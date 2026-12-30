/** One absent midpoint in A. Use reference pixels at 480 px/m throughout. */
export function detail(model) {
  const ends = [11 / 24, 13 / 24].map((t) => model.phase(t, 0))
  const coarse = model.split(...ends, 1e6)
  if (coarse.cuts.length !== 2) throw Error('Expected a forward arc at the left end')
  const fine = model.split(...ends)
  const middle = model.point(Math.PI)
  // Equal scale on both axes. Rotate the arc so time runs left to right.
  const y = model.point(ends[1])[1]
  const mag = Math.min(424 / (2 * y), 119 / Math.max(coarse.peak, 1))
  const project = (phi) => {
    const [x, y] = model.point(phi)
    return [240 + y * mag, 40 + (x - middle[0]) * mag]
  }
  const guide = Array.from({ length: 121 }, (_, i) =>
    project(ends[0] + (i * (ends[1] - ends[0])) / 120),
  )
  return { mag, guide, examples: [coarse, fine].map((s) => ({ gap: s.peak, xy: s.cuts.map(project) })) }
}
const path = (points) => 'M' + points.map((p) => p.map((n) => n.toFixed(4)).join(',')).join('L')

export function compare(model, text) {
  const { guide, examples } = detail(model)
  for (const [i, item] of examples.entries()) {
    const area = document.getElementById('detail' + i)
    const svg = area.querySelector('svg')
    const base = svg.querySelector('.guide')
    base.setAttribute('d', path(guide))
    svg.querySelector('.ink').setAttribute('d', path(item.xy))
    const marks = svg.querySelector('g')
    marks.replaceChildren()
    for (const [x, y] of item.xy) {
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      dot.setAttribute('cx', x)
      dot.setAttribute('cy', y)
      dot.setAttribute('r', 5.4)
      marks.append(dot)
    }
    area.querySelector('output').textContent = text('gap', { gap: item.gap.toFixed(2) })
  }
}
