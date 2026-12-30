// World coordinates in metres, +x right, +y up. Time is in milliseconds.
// Inputs are finite. A replay has at most 10,000 moves, each no longer
// than 500 gaps. Position components are within +/-10,000 metres.
// The renderer keeps one independent wake per skiff.

/**
 * Start an empty wake at {x,y}. Gap is from 0.05 to 100 metres.
 * Lifetime is from 1 to 60,000 ms. Return opaque mutable state.
 */
export function createWake(origin, gap, lifetime) {
  return {
    x: origin.x,
    y: origin.y,
    gap,
    lifetime,
    untilNext: gap,
    now: 0,
    active: []
  };
}

function relocate(wake, move) {
  wake.x = move.x;
  wake.y = move.y;
  wake.untilNext = wake.gap;
}

function place(wake, x, y, dx, dy, born) {
  wake.active.push({ x, y, dx, dy, born });
}

function travel(wake, move) {
  const vx = move.x - wake.x;
  const vy = move.y - wake.y;
  const length = Math.hypot(vx, vy);
  const start = wake.now;
  wake.now += move.ms;

  if (length > 0) {
    const tolerance = 1e-10 * wake.gap;
    // Index each crossing from this leg's start. Adding a gap to the
    // previous crossing hundreds of times can lose the one at the corner.
    const first = wake.untilNext;
    const crossings = Math.max(0, 1 + Math.floor((length - first + tolerance) / wake.gap));
    for (let i = 0; i < crossings; i++) {
      const d = first + i * wake.gap;
      const fraction = Math.abs(d - length) <= tolerance ? 1 : d / length;
      const born = start + (fraction === 1 ? move.ms : (d * move.ms) / length);
      const x = wake.x + fraction * vx;
      const y = wake.y + fraction * vy;
      place(wake, x, y, vx / length, vy / length, born);
    }
    const remainder = length - (first + (crossings - 1) * wake.gap);
    wake.untilNext = crossings && Math.abs(remainder) <= tolerance
      ? wake.gap
      : first + crossings * wake.gap - length;
  }
  wake.x = move.x;
  wake.y = move.y;
}

/**
 * Advance the wake in place. Moves are ordered, with absolute destinations.
 * {x,y,ms} travels in a straight line over 1 to 10,000 ms. Staying put
 * consumes time too. {x,y,ms:0,cut:true} relocates instantly. Neither
 * the launch nor a relocation deposits a fleck at its starting point.
 * An empty batch is valid. Do not change the move data.
 */
export function advance(wake, moves) {
  for (const move of moves) {
    if (move.cut) relocate(wake, move);
    else travel(wake, move);
  }
  const roundoff = 16 * Number.EPSILON * Math.max(1, wake.now);
  wake.active = wake.active.filter(mark => wake.now - mark.born < wake.lifetime - roundoff);
}

/**
 * Read a snapshot, oldest first. Each fleck has a fixed x,y, a unit
 * direction dx,dy and opacity alpha = 1 - age / lifetime. At age equal
 * to the lifetime it disappears. Reading does not advance the wake.
 */
export function draw(wake) {
  return wake.active.map(mark => ({
    x: mark.x,
    y: mark.y,
    dx: mark.dx,
    dy: mark.dy,
    alpha: 1 - (wake.now - mark.born) / wake.lifetime
  }));
}
