// SPDX-License-Identifier: MIT

function close(a, b, tolerance) {
  return Number.isFinite(a) && Math.abs(a - b) <= tolerance;
}

function vector(actual, expected, tolerance = 1e-6) {
  return actual?.length === expected.length && expected.every((n, i) => close(actual[i], n, tolerance));
}

// Compare the cycle in page pixels, allowing all eight legal traversals.
function celMatches({ fan, glow }, width, height, corners, wick) {
  return vector([glow.x, glow.y], wick, 1e-5) && fan.length === 4 &&
    corners.some((_, start) => [1, -1].some(step => corners.every((expected, i) => {
      const { x, y, u, v } = fan[(start + step * i + 4) % 4];
      return vector([x, y, u * width, v * height], expected, 1e-5);
    })));
}

function turnedStride({ placeCel }) {
  const placed = placeCel({ width: 64, height: 32 }, {
    width: 32, height: 24, pin: [16.5, 12.25], wick: [6.5, 9.5],
    trim: [4, 5], tile: [41, 7, 6, 10], turned: true
  }, {
    x: 20.25, y: 8.5, sx: 2, sy: 1, roll: Math.atan2(3, 4), left: true
  });
  return celMatches(placed, 64, 32, [
    [44.6, 17.7, 47, 7], [28.6, 5.7, 47, 17],
    [25, 10.5, 41, 17], [41, 22.5, 41, 7]
  ], [37.9, 18.3]);
}

function offsetPin({ placeCel }) {
  const placed = placeCel({ width: 32, height: 16 }, {
    width: 20, height: 12, pin: [8.25, 8], wick: [9.25, 5],
    trim: [2, 2], tile: [0, 8, 16, 8], turned: false
  }, { x: 12.5, y: 20, sx: 0.5, sy: 1.25, roll: 0, left: true });
  return celMatches(placed, 32, 16, [
    [15.625, 12.5, 0, 8], [7.625, 12.5, 16, 8],
    [7.625, 22.5, 16, 16], [15.625, 22.5, 0, 16]
  ], [12, 16.25]);
}

function bankThenReverse({ chase }) {
  const poses = chase({ forward: [0, 0, 2], up: [0, 3, 4] }, [
    { center: [1, 0, 0], tangent: [3, 0, 0], bank: 0 },
    { center: [1, 2, 0], tangent: [0, 2, 0], bank: 0 },
    { center: [1, 2, 3], tangent: [0, 0, 1], bank: Math.PI / 2 },
    { center: [1, 2, 1], tangent: [0, 0, -4], bank: 0 }
  ]);
  const banked = poses[2], reversed = poses[3];
  return poses.length === 4 &&
    vector(banked.right, [-1, 0, 0]) && vector(banked.up, [0, -1, 0]) &&
    vector(banked.eye, [1, 0.8, -1]) && vector(banked.aim, [1, 1.75, 9]) &&
    vector(reversed.right, [0, -1, 0]) && vector(reversed.up, [-1, 0, 0]) &&
    vector(reversed.eye, [-0.2, 2, 5]) && vector(reversed.aim, [0.75, 2, -5]);
}

function obliqueBend({ chase }) {
  const [pose] = chase({ forward: [0, 0, 1], up: [0, 1, 0] }, [
    { center: [1, 2, -3], tangent: [0.0006, 0.0008, -50], bank: 0 }
  ]);
  // The normal to the bend was -4/5 right + 3/5 up on entry.
  const normal = [0, 1, 2].map(i => -0.8 * pose.right[i] + 0.6 * pose.up[i]);
  const length = Math.hypot(0.001, 50);
  return vector(normal, [-0.8, 0.6, 0]) &&
    vector(pose.forward, [0.0006 / length, 0.0008 / length, -50 / length]);
}

function wakeMatches(marks, expected) {
  return marks.length === expected.length && expected.every((row, i) => {
    const { x, y, dx, dy, alpha } = marks[i];
    return vector([x, y, dx, dy, alpha], row);
  });
}

function diagonalThenCut({ createWake, advance, draw }) {
  const wake = createWake({ x: 0, y: 0 }, 5, 100);
  advance(wake, [{ x: 2, y: 0, ms: 20 }]);
  advance(wake, [
    { x: 2, y: 0, ms: 10 },
    { x: 6.8, y: 6.4, ms: 80 },
    { x: 4.8, y: 6.4, ms: 10 },
    { x: -1, y: 0, ms: 0, cut: true },
    { x: -1, y: -5, ms: 20 }
  ]);
  return wakeMatches(draw(wake), [
    [3.8, 2.4, 0.6, 0.8, 0.2],
    [6.8, 6.4, 0.6, 0.8, 0.7],
    [-1, -5, 0, -1, 1]
  ]);
}

function decimalTurnaround({ createWake, advance, draw }) {
  const wake = createWake({ x: 0, y: 0 }, 0.1, 4);
  advance(wake, [{ x: 0.7, y: 0, ms: 7 }]);
  const outward = wakeMatches(draw(wake), [
    [0.4, 0, 1, 0, 0.25], [0.5, 0, 1, 0, 0.5],
    [0.6, 0, 1, 0, 0.75], [0.7, 0, 1, 0, 1]
  ]);
  advance(wake, [{ x: 0.4, y: 0, ms: 3 }]);
  return outward && wakeMatches(draw(wake), [
    [0.7, 0, 1, 0, 0.25], [0.6, 0, -1, 0, 0.5],
    [0.5, 0, -1, 0, 0.75], [0.4, 0, -1, 0, 1]
  ]);
}

export function challenge(id, game) {
  if (id === 'B1') return { turnedStride: turnedStride(game), offsetPin: offsetPin(game) };
  if (id === 'B2') return { bankThenReverse: bankThenReverse(game), obliqueBend: obliqueBend(game) };
  if (id === 'B3') return { diagonalThenCut: diagonalThenCut(game), decimalTurnaround: decimalTurnaround(game) };
  return {};
}
