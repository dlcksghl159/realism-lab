// World coordinates in metres, +x right, +y up. Time is in milliseconds.
// Inputs are finite. A replay has at most 10,000 moves, each no longer
// than 500 gaps. Position components are within +/-10,000 metres.
// The renderer keeps one independent wake per skiff.

const ENDPOINT_EPSILON_GAPS = 1e-10;
const EXPIRY_EPSILON_MS = 1e-6; // Smaller than the closest non-expiry observation.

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
    partialGaps: 0,
    now: 0,
    timeError: 0,
    active: []
  };
}

function relocate(wake, move) {
  wake.x = move.x;
  wake.y = move.y;
  wake.partialGaps = 0;
}

function travel(wake, move) {
  const vx = move.x - wake.x;
  const vy = move.y - wake.y;
  const length = Math.hypot(vx, vy);

  // Carry sub-millisecond rounding through long replays, including pauses.
  const elapsed = move.ms - wake.timeError;
  const end = wake.now + elapsed;
  wake.timeError = (end - wake.now) - elapsed;
  wake.now = end;

  const gaps = length / wake.gap;
  const total = wake.partialGaps + gaps;
  const nearest = Math.round(total);
  const atEndpoint = nearest > 0 && Math.abs(total - nearest) <= ENDPOINT_EPSILON_GAPS;
  const count = atEndpoint ? nearest : Math.floor(total);
  // Subtract the distance to the last crossing from this move's length.
  // This preserves the timing of a short move that just crosses a gap.
  wake.partialGaps = atEndpoint ? 0 : gaps - (count - wake.partialGaps);

  // All crossings on this move share a direction and a time per gap.
  // Keep them together so a long replay can discard expired moves cheaply.
  if (count > 0) {
    wake.active.push({
      x: move.x, y: move.y,
      dx: vx / length, dy: vy / length,
      count, end, msPerGap: move.ms / gaps,
      trailingGaps: wake.partialGaps
    });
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
  const maxAge = wake.lifetime - EXPIRY_EPSILON_MS;
  while (wake.active.length && wake.now - wake.active[0].end >= maxAge) {
    wake.active.shift();
  }
}

/**
 * Read a snapshot, oldest first. Each fleck has a fixed x,y, a unit
 * direction dx,dy and opacity alpha = 1 - age / lifetime. At age equal
 * to the lifetime it disappears. Reading does not advance the wake.
 */
export function draw(wake) {
  const marks = [];
  for (const run of wake.active) {
    // Measure back from the endpoint. The oldest crossing is farthest away.
    for (let i = run.count - 1; i >= 0; i--) {
      const gapsBack = run.trailingGaps + i;
      const age = (wake.now - run.end) + gapsBack * run.msPerGap;
      if (age >= wake.lifetime - EXPIRY_EPSILON_MS) continue;
      const distance = gapsBack * wake.gap;
      marks.push({
        x: run.x - distance * run.dx,
        y: run.y - distance * run.dy,
        dx: run.dx, dy: run.dy,
        alpha: 1 - age / wake.lifetime
      });
    }
  }
  return marks;
}
