import { isDeepStrictEqual } from 'node:util';

// Read a vertex back in two independent coordinate systems. Its position
// and its UV must identify the same point in the original drawing.
function near(a, b, scale) {
  return Number.isFinite(a) && Math.abs(a - b) <= 1e-6 * Math.max(1, scale);
}

function checkCel(game, changes, move, page = { width: 384, height: 240 }) {
  const cel = {
    width: 96, height: 80, pin: [48, 64], wick: [67.25, 22],
    trim: [21, 11], tile: [173, 77, 64, 52], turned: false, ...changes
  };
  const pose = { x: 211.125, y: -27.5, sx: 1, sy: 1, roll: 0, left: false, ...move };
  const input = structuredClone([page, cel, pose]);
  const { fan, glow } = game.placeCel(...input);
  if (!isDeepStrictEqual(input, [page, cel, pose])) return false;
  if (!Array.isArray(fan) || fan.length !== 4) return false;

  function matchesPoint(p, x, y) {
    if (![p.x, p.y].every(Number.isFinite)) return false;
    const dx = p.x - pose.x;
    const dy = p.y - pose.y;
    const c = Math.cos(pose.roll);
    const s = Math.sin(pose.roll);
    const rawX = cel.pin[0] + (c * dx + s * dy) / (pose.left ? -pose.sx : pose.sx);
    const rawY = cel.pin[1] + (c * dy - s * dx) / pose.sy;
    return near(rawX, x, cel.width) && near(rawY, y, cel.height);
  }

  if (!matchesPoint(glow, ...cel.wick)) return false;
  const [tx, ty, w, h] = cel.tile;
  const order = [];
  for (const p of fan) {
    if (![p.u, p.v].every(Number.isFinite)) return false;
    const u = p.u * page.width - tx;
    const v = p.v * page.height - ty;
    const right = u > w / 2;
    const bottom = v > h / 2;
    if (!near(u, right ? w : 0, page.width) || !near(v, bottom ? h : 0, page.height)) {
      return false;
    }
    const x = cel.trim[0] + (cel.turned ? v : u);
    const y = cel.trim[1] + (cel.turned ? w - u : v);
    if (!matchesPoint(p, x, y)) return false;
    order.push((right ? 1 : 0) + (bottom ? 2 : 0));
  }
  return new Set(order).size === 4 &&
    order.every((corner, i) => (corner ^ order[(i + 1) % 4]) !== 3);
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
  const test = (...args) => checkCel(game, ...args);
  const lean = { sx: 1.65, sy: 0.7, roll: 0.54 };
  const centered = { trim: [16, 14] };
  const packed = { turned: true, tile: [49, 83, 52, 64] };
  return {
    symptom: checks({
      coatExtendsRight: () => test({}, {}),
      unevenTopAtRoll: () => test({ trim: [16, 2] }, lean),
      mirroredStep: () => test({ pin: [37.75, 62] }, { left: true }),
      turnedIdleFacingLeft: () => test({ ...centered, ...packed }, { left: true })
    }),
    transfer: checks({
      pinOutsideHem: () => test({
        trim: [53, 18], tile: [338, 177, 22, 31]
      }, { ...lean, left: true }),
      turnedStrideAtPageEdge: () => test({
        turned: true, tile: [205, 119, 52, 64], trim: [4, 20]
      }, { left: true, roll: -1.24, sx: 0.5, sy: 2.3 }, { width: 257, height: 183 }),
      offAxisPinInFullDrawing: () => test({
        pin: [41.5, 50.5], tile: [8, 8, 96, 80], trim: [0, 0]
      }, { ...lean, left: true }),
      turnedCropAtHalfScale: () => test({ ...packed, trim: [7, 5] }, { sx: 0.5, sy: 0.5 })
    }),
    preserve: checks({
      ordinaryIdle: () => test(centered, {}),
      leftIdleUnderRoll: () => test(centered, { ...lean, left: true }),
      packedFacingRight: () => test({ ...centered, ...packed }, lean),
      fullCelWithCustomPin: () => test({
        pin: [13.5, 29], trim: [0, 0], tile: [10, 2, 96, 80]
      }, { sx: 0.375, sy: 2, roll: -2.4 })
    })
  };
}
