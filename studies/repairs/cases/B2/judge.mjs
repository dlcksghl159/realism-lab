// Describe a track by known bends. Generate the tangents and the expected
// ride together. There is no need to recover a rotation from two tangents.
function mix(a, x, b, y) {
  return a.map((n, i) => x * n + y * b[i]);
}

function pair(a, b, degrees) {
  const angle = degrees * Math.PI / 180;
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [mix(a, c, b, s), mix(b, c, a, -s)];
}

function close(v, goal) {
  if (!Array.isArray(v) || v.length !== 3) return false;
  const scale = Math.max(1, Math.hypot(...goal));
  return goal.every((n, i) => Number.isFinite(v[i]) && Math.abs(v[i] - n) <= 2e-6 * scale);
}

// Each instruction gives a bearing in the current cross-section, the
// amount of bend toward it, and a camera bank. Test data uses degrees.
function ride(game, instructions, tilted = false, skew = 0) {
  let [r, u, f] = tilted
    ? [[0.8, -0.6, 0], [0.36, 0.48, -0.8], [0.48, 0.64, 0.6]]
    : [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const entry = { forward: f.map(n => n * 2.5), up: mix(u, 1.6, f, skew) };
  const keys = [];
  const expected = [];
  let center = [-3, 8.5, 12];
  for (const [bearing, turn, bank, speed = 1, offset = [0, 0, 0]] of instructions) {
    // Only the direction of the bend and the forward axis rotate.
    let [direction, side] = pair(r, u, bearing);
    if (turn === 180) {
      // This fixture uses bearing zero. Keep the reversal exact.
      f = f.map(n => -n);
      r = r.map(n => -n);
    } else {
      [f, direction] = pair(f, direction, turn);
      [r, u] = pair(direction, side, -bearing);
    }
    center = mix(mix(center, 1, f, 1.75), 1, offset, 1);
    keys.push({ center, tangent: f.map(n => n * speed), bank: bank * Math.PI / 180 });
    const [right, up] = pair(r, u, bank);
    const eye = mix(mix(center, 1, f, -4), 1, up, 1.2);
    const aim = mix(mix(center, 1, f, 6), 1, up, 0.25);
    expected.push({ right, up, forward: f, eye, aim });
  }
  const output = game.chase(entry, keys);
  if (!Array.isArray(output) || output.length !== expected.length) return false;
  return expected.every((frame, i) =>
    Object.entries(frame).every(([name, v]) => close(output[i][name], v))
  );
}

function checks(tests) {
  const result = {};
  for (const [name, run] of Object.entries(tests)) {
    try { result[name] = run() === true; }
    catch { result[name] = false; }
  }
  return result;
}

export function evaluate(game) {
  const test = (...args) => ride(game, ...args);
  return {
    symptom: checks({
      overVertical: () => test([[90, 70, 0], [90, 20, 0], [90, 8, 0]]),
      sparseCrest: () => test([[90, 32, 0], [90, 102, 0]]),
      fallingLoop: () => test([[-90, 85, -10], [-90, 16, 12], [-90, 55, 0]]),
      fullLoopWithBank: () => test([
        [90, 60, 30], [90, 60, -18], [90, 60, 0],
        [90, 60, 22], [90, 60, 6], [90, 60, 0]
      ])
    }),
    transfer: checks({
      compoundTurn: () => test([[90, 40, 0], [0, 65, 0], [-45, 27, 0]]),
      irregularStations: () => test([
        [15, 45, 10], [80, 25, 3, 1.4, [1.25, -0.5, 0.25]], [12, 31, -2]
      ]),
      tiltedLaunch: () => test([[36, 43, 0, 0.25], [-67, 20, 30, 11]], true, 0.6),
      unwindBankAtReversal: () => test([
        [45, 38, 36, 3], [0, 180, -24, 3], [0, 0, 0, 0.5]
      ], true),
      almostReversed: () => test([[-67, 179.99, 17, 8], [0, 0, 0, 2]], true)
    }),
    preserve: checks({
      flatBends: () => test([[0, 15, 11], [180, 53, -8], [0, 42, 0]]),
      nonAccumulatingBank: () => test([
        [0, 0, 21, 0.125], [0, 0, 21, 1], [0, 0, -15, 14], [0, 0, 0, 0.25]
      ], true, 0.5),
      shortClimb: () => test([[90, 42, 15], [-90, 15, 0], [90, 25, -20]]),
      flatReversal: () => test([[0, 0, 19], [0, 180, 5], [0, 35, 0]], true)
    })
  };
}
