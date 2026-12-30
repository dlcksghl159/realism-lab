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
  wake.now += move.ms;

  if (length >= wake.untilNext) {
    place(wake, move.x, move.y, vx / length, vy / length, wake.now);
    wake.untilNext = wake.gap;
  } else {
    wake.untilNext -= length;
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
  wake.active = wake.active.filter(mark => wake.now - mark.born < wake.lifetime);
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
