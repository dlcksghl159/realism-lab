// Coordinates are in the units of studies/line/transfer/corner.gd.
// The four after paths below are the measured results, not an implementation of the optimizer.
export const turns = {
  bend: {
    to: [1, 1],
    keys: 2,
    alt: 'The intended path turns north. The reduced path cuts across the diagonal.',
    note: 'At 0.50 s the shortcut leaves the rider 0.707 units from the corner.',
  },
  return: {
    to: [0, 0],
    keys: 1,
    alt: 'The intended path comes back. The reduced path stays at the start.',
    note: 'Both ends are in the same place. The reduced platform never reaches the rider, one unit away.',
  },
  longer: {
    to: [1, 1.125],
    keys: 3,
    alt: 'The exit is 12.5 percent faster and both paths turn together.',
    note: 'The exit speed rose by 12.5%. All three keys survived in this test.',
  },
  straight: {
    to: [2, 0],
    keys: 2,
    alt: 'The original and reduced paths continue along a straight line.',
    note: 'Both paths match throughout. Two keys are enough for this straight run.',
  },
}
export function probe(key, t) {
  const {
    to: [x, y],
    keys,
  } = turns[key]
  const first = t <= 0.5 ? [2 * t, 0] : [1 + (x - 1) * (2 * t - 1), y * (2 * t - 1)]
  const other = keys === 3 ? first : [x * t, y * t]
  const at = ([u, v]) => [71 + 144 * u, 191 - 144 * v]
  return {
    point: at(first),
    actual: at(other),
    last: at([x, y]),
    gap: Math.hypot(first[0] - other[0], first[1] - other[1]),
  }
}
