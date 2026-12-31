// Coordinates in CSS pixels. The prop is a disk at 0. The seat is a disk at 84.
// All histories are constructed, including the two different tasks on one path.
export const cases = [
  [
    'two',
    'tap',
    [
      [0, 0],
      [84, 84],
    ],
  ],
  [
    'two-soft',
    'tap',
    [
      [0, 2],
      [84, 86],
    ],
  ],
  [
    'abort-soft',
    'none',
    [
      [0, 2],
      [84, 86],
    ],
  ],
  [
    'soft-land',
    'tap',
    [
      [0, 0],
      [84, 89],
    ],
  ],
  ['out', 'drag', [[0, 45, 84]]],
  ['last', 'drag', [[0, 84]]],
  [
    'give-back',
    'none',
    [
      [0, 45, 2],
      [84, 86],
    ],
  ],
  [
    'short-return',
    'none',
    [
      [0, 9, 2],
      [84, 86],
    ],
  ],
  [
    'abort-site',
    'none',
    [
      [0, 0],
      [84, 64, 84],
    ],
  ],
  [
    'outside',
    'none',
    [
      [0, 45, -19],
      [84, 84],
    ],
  ],
  [
    'clear',
    'none',
    [
      [0, 0],
      [0, 0],
      [84, 84],
    ],
  ],
  [
    'miss-site',
    'none',
    [
      [0, 0],
      [95, 97],
      [84, 84],
    ],
  ],
]

export const methods = ['both', 'tap', 'drag']
export const radii = [0, 2, 4, 5, 6, 8, 9, 12]

export function hit(x, pointer = 0, revision = 27) {
  const site = Math.abs(x - 84) <= 12 ? 'east' : null
  const item = Math.abs(x) <= 12 ? 'spool' : null
  return { pointer, x, y: 0, revision, item, site, drop: site }
}
